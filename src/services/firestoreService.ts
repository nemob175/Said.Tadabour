import {
  collection,
  deleteDoc,
  deleteField,
  doc,
  getDoc,
  getDocs,
  increment,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  type Unsubscribe,
} from "firebase/firestore";
import {
  OperationType,
  auth,
  db,
  handleFirestoreError,
  isPermissionError,
} from "../firebase";
import type { Language } from "../data/podcastData";

export type MetricCategory =
  | "chapter"
  | "surah"
  | "tab"
  | "action"
  | "tafsir"
  | "closing"
  | "other";

export interface SiteStatsData {
  totalVisits: number;
  totalClicks: number;
  totalReflections: number;
  updatedAt?: Date | null;
}

export interface ItemMetricData {
  id: string;
  itemId: string;
  category: MetricCategory;
  label: string;
  surahId?: string;
  clickCount: number;
  updatedAt?: Date | null;
}

export type ManualResponderRole = "omar" | "salma" | "admin";

export interface ManualReplyRecord {
  responder: ManualResponderRole;
  responderName: string;
  replyText: string;
  referencedVerse?: string;
  repliedAtMs?: number;
  repliedAtDisplay?: string;
}

export interface HostReplyRecord {
  omarReply: string;
  salmaReply: string;
  referencedVerse: string;
}

export interface ReflectionRecord {
  id: string;
  surahId: string;
  language: Language;
  authorName: string;
  lessonTag: string;
  commentText: string;
  isPublished: boolean;
  authorUid?: string;
  hostReply?: HostReplyRecord;
  manualReply?: ManualReplyRecord;
  createdAtMs: number;
  createdAtDisplay: string;
}

const VISIT_SESSION_KEY = "athar_visit_recorded_v1";
const knownExistingMetrics = new Set<string>();

function sanitizeId(raw: string, maxLen = 128): string {
  const cleaned = raw
    .trim()
    .replace(/[^a-zA-Z0-9_\-]/g, "_")
    .replace(/^_+|_+$/g, "");
  return (cleaned || "item").slice(0, maxLen);
}

function truncateText(raw: string, maxLen: number): string {
  return String(raw ?? "").trim().slice(0, maxLen);
}

function isOnline(): boolean {
  return typeof navigator === "undefined" ? true : navigator.onLine;
}

function timestampToMs(ts: unknown): number {
  if (
    ts &&
    typeof ts === "object" &&
    "toMillis" in ts &&
    typeof (ts as { toMillis: () => number }).toMillis === "function"
  ) {
    return (ts as { toMillis: () => number }).toMillis();
  }
  if (ts instanceof Date) return ts.getTime();
  return Date.now();
}

function timestampToDate(ts: unknown): Date | null {
  if (
    ts &&
    typeof ts === "object" &&
    "toDate" in ts &&
    typeof (ts as { toDate: () => Date }).toDate === "function"
  ) {
    return (ts as { toDate: () => Date }).toDate();
  }
  return null;
}

async function ensureOrIncrementGlobalStat(
  field: "totalVisits" | "totalClicks" | "totalReflections"
): Promise<void> {
  if (!isOnline()) return;
  const statsPath = "siteStats/global";
  const statsRef = doc(db, "siteStats", "global");

  try {
    const snap = await getDoc(statsRef);
    if (!snap.exists()) {
      await setDoc(statsRef, {
        totalVisits: field === "totalVisits" ? 1 : 0,
        totalClicks: field === "totalClicks" ? 1 : 0,
        totalReflections: field === "totalReflections" ? 1 : 0,
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(statsRef, {
        [field]: increment(1),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (err) {
    if (isPermissionError(err)) {
      handleFirestoreError(err, OperationType.WRITE, statsPath);
    }
    // Non-blocking for offline/transient connectivity drops
  }
}

export async function recordSiteVisitOncePerSession(): Promise<void> {
  if (!isOnline()) return;
  try {
    if (typeof sessionStorage !== "undefined") {
      if (sessionStorage.getItem(VISIT_SESSION_KEY) === "1") {
        return;
      }
      sessionStorage.setItem(VISIT_SESSION_KEY, "1");
    }
  } catch {
    // Ignore storage restrictions
  }
  await ensureOrIncrementGlobalStat("totalVisits");
}

export async function trackItemClick(params: {
  itemId: string;
  category: MetricCategory;
  label: string;
  surahId?: string;
}): Promise<void> {
  if (!isOnline()) return;

  const metricId = sanitizeId(`${params.category}__${params.itemId}`, 128);
  const cleanLabel = truncateText(params.label, 160) || metricId;
  const cleanSurahId = params.surahId
    ? sanitizeId(params.surahId, 64)
    : undefined;
  const metricPath = `itemMetrics/${metricId}`;
  const metricRef = doc(db, "itemMetrics", metricId);

  try {
    if (knownExistingMetrics.has(metricId)) {
      await updateDoc(metricRef, {
        clickCount: increment(1),
        label: cleanLabel,
        updatedAt: serverTimestamp(),
      });
    } else {
      const snap = await getDoc(metricRef);
      if (snap.exists()) {
        knownExistingMetrics.add(metricId);
        await updateDoc(metricRef, {
          clickCount: increment(1),
          label: cleanLabel,
          updatedAt: serverTimestamp(),
        });
      } else {
        const payload: Record<string, unknown> = {
          itemId: metricId,
          category: params.category,
          label: cleanLabel,
          clickCount: 1,
          updatedAt: serverTimestamp(),
        };
        if (cleanSurahId) {
          payload.surahId = cleanSurahId;
        }
        await setDoc(metricRef, payload);
        knownExistingMetrics.add(metricId);
      }
    }

    await ensureOrIncrementGlobalStat("totalClicks");
  } catch (err) {
    if (isPermissionError(err)) {
      handleFirestoreError(err, OperationType.WRITE, metricPath);
    }
  }
}

export function subscribeSiteStats(
  onData: (stats: SiteStatsData) => void
): Unsubscribe {
  const statsPath = "siteStats/global";
  const statsRef = doc(db, "siteStats", "global");

  return onSnapshot(
    statsRef,
    (snap) => {
      if (!snap.exists()) {
        onData({ totalVisits: 0, totalClicks: 0, totalReflections: 0, updatedAt: null });
        return;
      }
      const d = snap.data();
      onData({
        totalVisits: Number(d.totalVisits ?? 0),
        totalClicks: Number(d.totalClicks ?? 0),
        totalReflections: Number(d.totalReflections ?? 0),
        updatedAt: timestampToDate(d.updatedAt),
      });
    },
    (err) => {
      if (isPermissionError(err)) {
        handleFirestoreError(err, OperationType.GET, statsPath);
      }
    }
  );
}

export async function fetchItemMetrics(): Promise<ItemMetricData[]> {
  if (!isOnline()) return [];
  const path = "itemMetrics";
  try {
    const q = query(
      collection(db, path),
      where("clickCount", ">=", 0),
      limit(100)
    );
    const snap = await getDocs(q);
    const items: ItemMetricData[] = snap.docs.map((docSnap) => {
      const d = docSnap.data();
      knownExistingMetrics.add(docSnap.id);
      return {
        id: docSnap.id,
        itemId: String(d.itemId ?? docSnap.id),
        category: (d.category as MetricCategory) ?? "other",
        label: String(d.label ?? docSnap.id),
        surahId: d.surahId ? String(d.surahId) : undefined,
        clickCount: Number(d.clickCount ?? 0),
        updatedAt: timestampToDate(d.updatedAt),
      };
    });
    return items.sort((a, b) => b.clickCount - a.clickCount);
  } catch (err) {
    if (isPermissionError(err)) {
      handleFirestoreError(err, OperationType.LIST, path);
    }
    return [];
  }
}

function mapManualReply(
  raw: unknown,
  locale: Language
): ManualReplyRecord | undefined {
  if (!raw || typeof raw !== "object") return undefined;
  const r = raw as Record<string, unknown>;
  const responderRaw = String(r.responder ?? "admin");
  const responder: ManualResponderRole =
    responderRaw === "omar" || responderRaw === "salma" ? responderRaw : "admin";
  const replyText = String(r.replyText ?? "").trim();
  if (!replyText) return undefined;
  const repliedAtMs = r.repliedAt ? timestampToMs(r.repliedAt) : undefined;
  return {
    responder,
    responderName:
      String(r.responderName ?? "").trim() ||
      (responder === "omar"
        ? locale === "ar"
          ? "عمر"
          : "Omar"
        : responder === "salma"
        ? locale === "ar"
          ? "سلمى"
          : "Salma"
        : locale === "ar"
        ? "المشرف"
        : "Admin"),
    replyText,
    referencedVerse: r.referencedVerse
      ? String(r.referencedVerse).trim() || undefined
      : undefined,
    repliedAtMs,
    repliedAtDisplay: repliedAtMs
      ? new Date(repliedAtMs).toLocaleDateString(
          locale === "ar" ? "ar-EG" : "en-US",
          { year: "numeric", month: "short", day: "numeric" }
        )
      : undefined,
  };
}

export function subscribePublishedReflections(
  surahId: string,
  locale: Language,
  onData: (items: ReflectionRecord[]) => void
): Unsubscribe {
  const path = "reflections";
  const cleanSurah = sanitizeId(surahId, 64);
  const q = query(
    collection(db, path),
    where("isPublished", "==", true),
    limit(100)
  );

  return onSnapshot(
    q,
    (snap) => {
      const list: ReflectionRecord[] = snap.docs
        .map((docSnap) => {
          const d = docSnap.data();
          const ms = timestampToMs(d.createdAt);
          return {
            id: docSnap.id,
            surahId: String(d.surahId ?? ""),
            language: d.language === "en" ? ("en" as const) : ("ar" as const),
            authorName: String(d.authorName ?? ""),
            lessonTag: String(d.lessonTag ?? ""),
            commentText: String(d.commentText ?? ""),
            isPublished: Boolean(d.isPublished),
            authorUid: d.authorUid ? String(d.authorUid) : undefined,
            hostReply: d.hostReply
              ? {
                  omarReply: String(d.hostReply.omarReply ?? ""),
                  salmaReply: String(d.hostReply.salmaReply ?? ""),
                  referencedVerse: String(d.hostReply.referencedVerse ?? ""),
                }
              : undefined,
            manualReply: mapManualReply(d.manualReply, locale),
            createdAtMs: ms,
            createdAtDisplay: new Date(ms).toLocaleDateString(
              locale === "ar" ? "ar-EG" : "en-US",
              { year: "numeric", month: "short", day: "numeric" }
            ),
          };
        })
        .filter((item) => item.surahId === cleanSurah)
        .sort((a, b) => b.createdAtMs - a.createdAtMs);
      onData(list);
    },
    (err) => {
      if (isPermissionError(err)) {
        handleFirestoreError(err, OperationType.LIST, path);
      }
    }
  );
}

export async function fetchAllReflectionsForAdmin(
  locale: Language = "ar"
): Promise<ReflectionRecord[]> {
  if (!isOnline()) return [];
  const path = "reflections";
  try {
    const q = query(
      collection(db, path),
      where("isPublished", "in", [true, false]),
      limit(100)
    );
    const snap = await getDocs(q);
    return snap.docs
      .map((docSnap) => {
        const d = docSnap.data();
        const ms = timestampToMs(d.createdAt);
        return {
          id: docSnap.id,
          surahId: String(d.surahId ?? ""),
          language: d.language === "en" ? ("en" as const) : ("ar" as const),
          authorName: String(d.authorName ?? ""),
          lessonTag: String(d.lessonTag ?? ""),
          commentText: String(d.commentText ?? ""),
          isPublished: Boolean(d.isPublished),
          authorUid: d.authorUid ? String(d.authorUid) : undefined,
          hostReply: d.hostReply
            ? {
                omarReply: String(d.hostReply.omarReply ?? ""),
                salmaReply: String(d.hostReply.salmaReply ?? ""),
                referencedVerse: String(d.hostReply.referencedVerse ?? ""),
              }
            : undefined,
          manualReply: mapManualReply(d.manualReply, locale),
          createdAtMs: ms,
          createdAtDisplay: new Date(ms).toLocaleDateString(
            locale === "ar" ? "ar-EG" : "en-US",
            { year: "numeric", month: "short", day: "numeric" }
          ),
        };
      })
      .sort((a, b) => b.createdAtMs - a.createdAtMs);
  } catch (err) {
    if (isPermissionError(err)) {
      handleFirestoreError(err, OperationType.LIST, path);
    }
    return [];
  }
}

export async function createReflectionInDb(params: {
  surahId: string;
  language: Language;
  authorName: string;
  lessonTag: string;
  commentText: string;
}): Promise<string> {
  const id = sanitizeId(
    `cmt-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    128
  );
  const path = `reflections/${id}`;
  const cleanComment = truncateText(params.commentText, 1000);
  if (cleanComment.length < 8) {
    throw new Error("Comment must be at least 8 characters.");
  }

  const payload: Record<string, unknown> = {
    surahId: sanitizeId(params.surahId, 64),
    language: params.language === "en" ? "en" : "ar",
    authorName: truncateText(params.authorName, 80) || "مستمع كريم",
    lessonTag: truncateText(params.lessonTag, 120) || "تدبّر",
    commentText: cleanComment,
    isPublished: true,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  if (auth.currentUser?.uid) {
    payload.authorUid = auth.currentUser.uid;
  }

  try {
    await setDoc(doc(db, "reflections", id), payload);
    await ensureOrIncrementGlobalStat("totalReflections");
    return id;
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

export async function saveManualReplyInDb(
  reflectionId: string,
  reply: {
    responder: ManualResponderRole;
    responderName: string;
    replyText: string;
    referencedVerse?: string;
  }
): Promise<void> {
  const cleanId = sanitizeId(reflectionId, 128);
  const path = `reflections/${cleanId}`;
  const cleanText = truncateText(reply.replyText, 1500);
  if (cleanText.length < 2) {
    throw new Error("Reply must be at least 2 characters.");
  }

  const manualReplyPayload: Record<string, unknown> = {
    responder:
      reply.responder === "omar" || reply.responder === "salma"
        ? reply.responder
        : "admin",
    responderName: truncateText(reply.responderName, 40) || "المشرف",
    replyText: cleanText,
    repliedAt: serverTimestamp(),
  };

  const cleanVerse = reply.referencedVerse
    ? truncateText(reply.referencedVerse, 240)
    : "";
  if (cleanVerse) {
    manualReplyPayload.referencedVerse = cleanVerse;
  }

  try {
    await updateDoc(doc(db, "reflections", cleanId), {
      manualReply: manualReplyPayload,
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

export async function deleteManualReplyInDb(
  reflectionId: string
): Promise<void> {
  const cleanId = sanitizeId(reflectionId, 128);
  const path = `reflections/${cleanId}`;
  try {
    await updateDoc(doc(db, "reflections", cleanId), {
      manualReply: deleteField(),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

export async function deleteReflectionInDb(reflectionId: string): Promise<void> {
  const cleanId = sanitizeId(reflectionId, 128);
  const path = `reflections/${cleanId}`;
  try {
    await deleteDoc(doc(db, "reflections", cleanId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}
