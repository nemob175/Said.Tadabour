import React, { useEffect, useMemo, useState } from "react";
import {
  BarChart3,
  Users,
  MousePointerClick,
  MessageSquare,
  RefreshCw,
  ShieldCheck,
  LogIn,
  LogOut,
  Trash2,
  HardDriveDownload,
  Reply,
  Pencil,
} from "lucide-react";
import { onAuthStateChanged, type User } from "firebase/auth";
import {
  ADMIN_EMAIL,
  auth,
  signInWithGoogle,
  signOutUser,
} from "../firebase";
import {
  deleteManualReplyInDb,
  deleteReflectionInDb,
  fetchAllReflectionsForAdmin,
  fetchItemMetrics,
  saveManualReplyInDb,
  subscribeSiteStats,
  type ItemMetricData,
  type ManualResponderRole,
  type MetricCategory,
  type ReflectionRecord,
  type SiteStatsData,
} from "../services/firestoreService";
import { SURAHS_CATALOG, type Language } from "../data/podcastData";
import { useOnlineStatus } from "../hooks/useOnlineStatus";
import { ManualReplyForm } from "./ManualReplyForm";

interface AnalyticsViewProps {
  language: Language;
}

export const AnalyticsView: React.FC<AnalyticsViewProps> = ({ language }) => {
  const isArabic = language === "ar";
  const isOnline = useOnlineStatus();

  const [stats, setStats] = useState<SiteStatsData>({
    totalVisits: 0,
    totalClicks: 0,
    totalReflections: 0,
    updatedAt: null,
  });
  const [metrics, setMetrics] = useState<ItemMetricData[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<"all" | MetricCategory>("all");
  const [isLoadingMetrics, setIsLoadingMetrics] = useState(false);

  const [user, setUser] = useState<User | null>(auth.currentUser);
  const [adminReflections, setAdminReflections] = useState<ReflectionRecord[]>([]);
  const [editingReplyId, setEditingReplyId] = useState<string | null>(null);
  const [authError, setAuthError] = useState<string | null>(null);

  const isAdmin =
    Boolean(user?.emailVerified) && user?.email === ADMIN_EMAIL;

  const offlineAudioSummary = useMemo(() => {
    let chapterCount = 0;
    let closingCount = 0;
    for (const s of SURAHS_CATALOG) {
      chapterCount += s.ar.chapters.length + s.en.chapters.length;
      closingCount += 2;
    }
    return { chapterCount, closingCount, total: chapterCount + closingCount };
  }, []);

  useEffect(() => {
    const unsubAuth = onAuthStateChanged(auth, (u) => setUser(u));
    return () => unsubAuth();
  }, []);

  useEffect(() => {
    if (!isOnline) return;
    const unsubStats = subscribeSiteStats((data) => {
      setStats(data);
    });
    return () => unsubStats();
  }, [isOnline]);

  async function loadMetrics() {
    if (!isOnline) return;
    setIsLoadingMetrics(true);
    try {
      const list = await fetchItemMetrics();
      setMetrics(list);
      if (isAdmin) {
        const allRefs = await fetchAllReflectionsForAdmin(language);
        setAdminReflections(allRefs);
      }
    } finally {
      setIsLoadingMetrics(false);
    }
  }

  useEffect(() => {
    void loadMetrics();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOnline, isAdmin, language]);

  const filteredMetrics = useMemo(() => {
    if (selectedCategory === "all") return metrics;
    return metrics.filter((m) => m.category === selectedCategory);
  }, [metrics, selectedCategory]);

  const categoryLabels: Record<"all" | MetricCategory, string> = isArabic
    ? {
        all: "الكل",
        chapter: "الفقرات الصوتية",
        surah: "السور",
        tab: "الأقسام",
        tafsir: "التفسير",
        closing: "السؤال الختامي",
        action: "الأزرار والإجراءات",
        other: "أخرى",
      }
    : {
        all: "All",
        chapter: "Chapters",
        surah: "Surahs",
        tab: "Tabs",
        tafsir: "Tafsir",
        closing: "Closing Audio",
        action: "Actions",
        other: "Other",
      };

  async function handleAdminSignIn() {
    setAuthError(null);
    try {
      await signInWithGoogle();
    } catch (err) {
      setAuthError(
        err instanceof Error
          ? err.message
          : isArabic
          ? "تعذر تسجيل الدخول."
          : "Sign-in failed."
      );
    }
  }

  async function handleDeleteReflection(id: string) {
    await deleteReflectionInDb(id);
    setAdminReflections((prev) => prev.filter((r) => r.id !== id));
    if (editingReplyId === id) setEditingReplyId(null);
  }

  async function handleSaveAdminReply(
    id: string,
    payload: {
      responder: ManualResponderRole;
      responderName: string;
      replyText: string;
      referencedVerse?: string;
    }
  ) {
    await saveManualReplyInDb(id, payload);
    const updated = await fetchAllReflectionsForAdmin(language);
    setAdminReflections(updated);
    setEditingReplyId(null);
  }

  async function handleDeleteAdminReply(id: string) {
    await deleteManualReplyInDb(id);
    const updated = await fetchAllReflectionsForAdmin(language);
    setAdminReflections(updated);
    if (editingReplyId === id) setEditingReplyId(null);
  }

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 py-8 lg:py-10 space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-[#926C2C] dark:text-[#D4AF6A]">
            {isArabic ? "قاعدة البيانات والتحليلات" : "Database & Analytics"}
          </p>
          <h2 className="mt-1 font-serif text-2xl sm:text-3xl font-bold text-[#18181B] dark:text-[#F4F1EA]">
            {isArabic
              ? "إحصائيات الزوار والنقرات والمشاركات"
              : "Visitors, Clicks & Reflections"}
          </h2>
        </div>

        <button
          type="button"
          onClick={() => void loadMetrics()}
          disabled={isLoadingMetrics || !isOnline}
          className="inline-flex items-center gap-2 rounded-lg border border-[#D8D3C8] dark:border-[#2C3630] bg-white dark:bg-[#141A17] px-3.5 py-2 text-xs font-semibold text-[#18181B] dark:text-[#F4F1EA] hover:bg-[#F5F3EE] dark:hover:bg-[#1B2420] disabled:opacity-50 transition-colors"
        >
          <RefreshCw
            className={`h-3.5 w-3.5 ${isLoadingMetrics ? "animate-spin" : ""}`}
            aria-hidden="true"
          />
          <span>{isArabic ? "تحديث البيانات" : "Refresh"}</span>
        </button>
      </div>

      {/* Top KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-xl border border-[#E5E1D8] dark:border-[#242D28] bg-[#F5F3EE] dark:bg-[#141B18] p-5">
          <div className="flex items-center justify-between text-xs text-[#6B675E] dark:text-[#9CA3AF]">
            <span>{isArabic ? "إجمالي الزيارات" : "Total Visits"}</span>
            <Users className="h-4 w-4 text-[#14532D] dark:text-[#86EFAC]" aria-hidden="true" />
          </div>
          <p className="mt-2 text-3xl font-bold tabular-nums text-[#18181B] dark:text-[#F4F1EA]">
            {stats.totalVisits.toLocaleString(isArabic ? "ar-EG" : "en-US")}
          </p>
        </div>

        <div className="rounded-xl border border-[#E5E1D8] dark:border-[#242D28] bg-[#F5F3EE] dark:bg-[#141B18] p-5">
          <div className="flex items-center justify-between text-xs text-[#6B675E] dark:text-[#9CA3AF]">
            <span>{isArabic ? "نقرات العناصر والفقرات" : "Item & Chapter Clicks"}</span>
            <MousePointerClick className="h-4 w-4 text-[#14532D] dark:text-[#86EFAC]" aria-hidden="true" />
          </div>
          <p className="mt-2 text-3xl font-bold tabular-nums text-[#18181B] dark:text-[#F4F1EA]">
            {stats.totalClicks.toLocaleString(isArabic ? "ar-EG" : "en-US")}
          </p>
        </div>

        <div className="rounded-xl border border-[#E5E1D8] dark:border-[#242D28] bg-[#F5F3EE] dark:bg-[#141B18] p-5">
          <div className="flex items-center justify-between text-xs text-[#6B675E] dark:text-[#9CA3AF]">
            <span>{isArabic ? "مشاركات الزوار" : "Listener Reflections"}</span>
            <MessageSquare className="h-4 w-4 text-[#926C2C] dark:text-[#D4AF6A]" aria-hidden="true" />
          </div>
          <p className="mt-2 text-3xl font-bold tabular-nums text-[#18181B] dark:text-[#F4F1EA]">
            {stats.totalReflections.toLocaleString(isArabic ? "ar-EG" : "en-US")}
          </p>
        </div>

        <div className="rounded-xl border border-[#14532D]/30 dark:border-[#86EFAC]/25 bg-[#EFF5F1] dark:bg-[#141F19] p-5">
          <div className="flex items-center justify-between text-xs text-[#14532D] dark:text-[#86EFAC]">
            <span>{isArabic ? "ملفات الصوت المحفوظة" : "Saved Offline MP3s"}</span>
            <HardDriveDownload className="h-4 w-4" aria-hidden="true" />
          </div>
          <p className="mt-2 text-3xl font-bold tabular-nums text-[#14532D] dark:text-[#86EFAC]">
            {offlineAudioSummary.total.toLocaleString(isArabic ? "ar-EG" : "en-US")}
          </p>
          <p className="mt-1 text-[11px] text-[#52525B] dark:text-[#B8B4AA]">
            {isArabic
              ? `${offlineAudioSummary.chapterCount} فقرة + ${offlineAudioSummary.closingCount} أسئلة ختامية`
              : `${offlineAudioSummary.chapterCount} chapters + ${offlineAudioSummary.closingCount} closings`}
          </p>
        </div>
      </div>

      {/* Item & Chapter Click Breakdown */}
      <section className="rounded-xl border border-[#E5E1D8] dark:border-[#242D28] bg-white dark:bg-[#141A17] p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E5E1D8] dark:border-[#242D28] pb-3">
          <div className="flex items-center gap-2">
            <BarChart3 className="h-4 w-4 text-[#14532D] dark:text-[#86EFAC]" aria-hidden="true" />
            <h3 className="font-serif text-lg font-bold text-[#18181B] dark:text-[#F4F1EA]">
              {isArabic
                ? "تفاصيل النقرات على العناصر والفقرات"
                : "Item & Chapter Engagement Breakdown"}
            </h3>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {(
              ["all", "chapter", "surah", "tab", "tafsir", "closing", "action"] as const
            ).map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`rounded-lg px-2.5 py-1 text-xs font-medium transition-colors ${
                  selectedCategory === cat
                    ? "bg-[#14532D] text-white"
                    : "bg-[#F5F3EE] dark:bg-[#0E1311] text-[#52525B] dark:text-[#B8B4AA] border border-[#E5E1D8] dark:border-[#242D28]"
                }`}
              >
                {categoryLabels[cat]}
              </button>
            ))}
          </div>
        </div>

        {filteredMetrics.length === 0 ? (
          <p className="py-6 text-center text-sm text-[#6B675E] dark:text-[#9CA3AF]">
            {isArabic
              ? "لا توجد نقرات مسجّلة في هذا التصنيف بعد — ستظهر تلقائياً بمجرد تفاعل الزوار مع الفقرات والأزرار."
              : "No clicks recorded in this category yet."}
          </p>
        ) : (
          <div className="divide-y divide-[#E5E1D8] dark:divide-[#242D28]">
            {filteredMetrics.map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between gap-4 py-3 text-sm"
              >
                <div className="min-w-0">
                  <p className="font-medium text-[#18181B] dark:text-[#F4F1EA] truncate">
                    {item.label}
                  </p>
                  <p className="text-xs text-[#6B675E] dark:text-[#9CA3AF]">
                    {categoryLabels[item.category]}
                    {item.surahId ? ` · ${item.surahId}` : ""}
                  </p>
                </div>
                <span className="rounded-md bg-[#EFF5F1] dark:bg-[#16221B] px-2.5 py-1 text-xs font-bold tabular-nums text-[#14532D] dark:text-[#86EFAC] shrink-0">
                  {item.clickCount.toLocaleString(isArabic ? "ar-EG" : "en-US")}{" "}
                  {isArabic ? "نقرة" : "clicks"}
                </span>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Admin Moderation Panel */}
      <section className="rounded-xl border border-[#E5E1D8] dark:border-[#242D28] bg-[#F5F3EE] dark:bg-[#141B18] p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 text-[#926C2C] dark:text-[#D4AF6A]" aria-hidden="true" />
            <h3 className="font-serif text-lg font-bold text-[#18181B] dark:text-[#F4F1EA]">
              {isArabic ? "إدارة المشاركات (للمشرف)" : "Admin Moderation"}
            </h3>
          </div>

          {!user ? (
            <button
              type="button"
              onClick={() => void handleAdminSignIn()}
              disabled={!isOnline}
              className="inline-flex items-center gap-2 rounded-lg bg-[#14532D] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#0F3F22] disabled:opacity-50"
            >
              <LogIn className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{isArabic ? "دخول المشرف بـ Google" : "Admin Google Sign-In"}</span>
            </button>
          ) : (
            <div className="flex items-center gap-3 text-xs">
              <span className="text-[#52525B] dark:text-[#B8B4AA]">
                {user.email}
              </span>
              <button
                type="button"
                onClick={() => void signOutUser()}
                className="inline-flex items-center gap-1 rounded-lg border border-[#D8D3C8] dark:border-[#2C3630] bg-white dark:bg-[#0E1311] px-2.5 py-1.5 font-medium text-[#52525B] dark:text-[#B8B4AA]"
              >
                <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{isArabic ? "خروج" : "Sign Out"}</span>
              </button>
            </div>
          )}
        </div>

        {authError && (
          <p className="text-xs text-[#991B1B] dark:text-[#FCA5A5]">{authError}</p>
        )}

        {isAdmin ? (
          adminReflections.length === 0 ? (
            <p className="text-xs text-[#6B675E] dark:text-[#9CA3AF]">
              {isArabic ? "لا توجد مشاركات مسجلة في قاعدة البيانات بعد." : "No reflections in database yet."}
            </p>
          ) : (
            <div className="space-y-3">
              {adminReflections.map((ref) => {
                const isEditing = editingReplyId === ref.id;
                return (
                  <div
                    key={ref.id}
                    className="rounded-lg border border-[#E5E1D8] dark:border-[#242D28] bg-white dark:bg-[#101613] p-4 text-xs space-y-2.5"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="space-y-1 min-w-0">
                        <div className="font-bold text-[#18181B] dark:text-[#F4F1EA]">
                          {ref.authorName} ·{" "}
                          <span className="text-[#926C2C] dark:text-[#D4AF6A]">
                            {ref.surahId}
                          </span>{" "}
                          · {ref.createdAtDisplay}
                        </div>
                        <p className="text-[#3F3F46] dark:text-[#D4D0C7] leading-relaxed">
                          {ref.commentText}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => void handleDeleteReflection(ref.id)}
                        aria-label={isArabic ? "حذف المشاركة" : "Delete reflection"}
                        className="rounded-md p-1.5 text-[#DC2626] hover:bg-[#DC2626]/10 shrink-0"
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>

                    {ref.manualReply && !isEditing && (
                      <div className="rounded-lg border border-[#E5E1D8] dark:border-[#242D28] bg-[#F5F3EE] dark:bg-[#141A17] p-3 space-y-1">
                        <div className="flex flex-wrap items-center gap-2 text-[11px]">
                          <span className="font-bold text-[#14532D] dark:text-[#86EFAC]">
                            {ref.manualReply.responderName}
                          </span>
                          {ref.manualReply.referencedVerse && (
                            <>
                              <span aria-hidden="true" className="text-[#A1A1AA]">
                                ·
                              </span>
                              <span className="text-[#52525B] dark:text-[#B8B4AA]">
                                {ref.manualReply.referencedVerse}
                              </span>
                            </>
                          )}
                        </div>
                        <p className="text-[#27272A] dark:text-[#EAE6DD] leading-relaxed whitespace-pre-wrap">
                          {ref.manualReply.replyText}
                        </p>
                      </div>
                    )}

                    {!isEditing ? (
                      <div className="flex flex-wrap items-center gap-4 pt-1 border-t border-[#E5E1D8]/70 dark:border-[#242D28]">
                        <button
                          type="button"
                          onClick={() => setEditingReplyId(ref.id)}
                          className="inline-flex items-center gap-1.5 font-semibold text-[#14532D] dark:text-[#86EFAC] hover:underline"
                        >
                          {ref.manualReply ? (
                            <>
                              <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>{isArabic ? "تعديل الرد" : "Edit Reply"}</span>
                            </>
                          ) : (
                            <>
                              <Reply className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>
                                {isArabic ? "إضافة رد يدوي" : "Add Manual Reply"}
                              </span>
                            </>
                          )}
                        </button>

                        {ref.manualReply && (
                          <button
                            type="button"
                            onClick={() => void handleDeleteAdminReply(ref.id)}
                            className="inline-flex items-center gap-1 font-medium text-[#DC2626] hover:underline"
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>{isArabic ? "حذف الرد" : "Delete Reply"}</span>
                          </button>
                        )}
                      </div>
                    ) : (
                      <ManualReplyForm
                        language={language}
                        initialReply={ref.manualReply}
                        onSave={(payload) =>
                          handleSaveAdminReply(ref.id, payload)
                        }
                        onCancel={() => setEditingReplyId(null)}
                      />
                    )}
                  </div>
                );
              })}
            </div>
          )
        ) : (
          <p className="text-xs text-[#6B675E] dark:text-[#9CA3AF]">
            {isArabic
              ? "يتم حفظ جميع المشاركات والزيارات والنقرات تلقائياً في قاعدة بيانات التطبيق. سجّل الدخول بحساب المشرف لإدارة المشاركات."
              : "All visits, clicks, and reflections are saved automatically. Sign in with the admin account to moderate submissions."}
          </p>
        )}
      </section>
    </div>
  );
};
