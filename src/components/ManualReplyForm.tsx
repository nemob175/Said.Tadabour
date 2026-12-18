import React, { useState } from "react";
import { AlertCircle, Check, Loader2, X } from "lucide-react";
import type { Language } from "../data/podcastData";
import type {
  ManualReplyRecord,
  ManualResponderRole,
} from "../services/firestoreService";

interface ManualReplyFormProps {
  language: Language;
  initialReply?: ManualReplyRecord;
  onSave: (payload: {
    responder: ManualResponderRole;
    responderName: string;
    replyText: string;
    referencedVerse?: string;
  }) => Promise<void>;
  onCancel: () => void;
}

const MAX_REPLY_LEN = 1500;
const MIN_REPLY_LEN = 2;
const MAX_VERSE_LEN = 240;

export const ManualReplyForm: React.FC<ManualReplyFormProps> = ({
  language,
  initialReply,
  onSave,
  onCancel,
}) => {
  const isArabic = language === "ar";
  const [responder, setResponder] = useState<ManualResponderRole>(
    initialReply?.responder ?? "admin"
  );
  const [referencedVerse, setReferencedVerse] = useState(
    initialReply?.referencedVerse ?? ""
  );
  const [replyText, setReplyText] = useState(initialReply?.replyText ?? "");
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const responderOptions: Array<{
    id: ManualResponderRole;
    label: string;
    activeClass: string;
  }> = [
    {
      id: "omar",
      label: isArabic ? "عمر" : "Omar",
      activeClass:
        "border-[#14532D] bg-[#14532D] text-white dark:border-[#86EFAC] dark:bg-[#1E6B3B]",
    },
    {
      id: "salma",
      label: isArabic ? "سلمى" : "Salma",
      activeClass:
        "border-[#926C2C] bg-[#926C2C] text-white dark:border-[#D4AF6A] dark:bg-[#8C6423]",
    },
    {
      id: "admin",
      label: isArabic ? "المشرف" : "Admin",
      activeClass:
        "border-[#3F3F46] bg-[#27272A] text-white dark:border-[#D4D0C7] dark:bg-[#3F3F46]",
    },
  ];

  function getResponderDisplayName(role: ManualResponderRole): string {
    if (role === "omar") return isArabic ? "عمر" : "Omar";
    if (role === "salma") return isArabic ? "سلمى" : "Salma";
    return isArabic ? "المشرف" : "Admin";
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const cleanedReply = replyText.trim();
    const cleanedVerse = referencedVerse.trim();

    if (cleanedReply.length < MIN_REPLY_LEN) {
      setError(
        isArabic
          ? "يُرجى كتابة نص الرد (حرفان على الأقل)."
          : "Please enter a reply (at least 2 characters)."
      );
      return;
    }

    if (cleanedReply.length > MAX_REPLY_LEN) {
      setError(
        isArabic
          ? `تجاوز النص الحد الأقصى (${MAX_REPLY_LEN} حرف).`
          : `Reply exceeds maximum length (${MAX_REPLY_LEN} chars).`
      );
      return;
    }

    if (cleanedVerse.length > MAX_VERSE_LEN) {
      setError(
        isArabic
          ? `تجاوز الشاهد القرآني الحد الأقصى (${MAX_VERSE_LEN} حرف).`
          : `Reference exceeds maximum length (${MAX_VERSE_LEN} chars).`
      );
      return;
    }

    setError(null);
    setIsSaving(true);
    try {
      await onSave({
        responder,
        responderName: getResponderDisplayName(responder),
        replyText: cleanedReply,
        referencedVerse: cleanedVerse || undefined,
      });
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : isArabic
          ? "تعذر حفظ الرد في قاعدة البيانات."
          : "Could not save reply."
      );
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="mt-3 rounded-lg border border-[#D8D3C8] dark:border-[#2C3630] bg-[#FAFAF8] dark:bg-[#0E1311] p-4 space-y-3"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs font-semibold text-[#18181B] dark:text-[#F4F1EA]">
          {isArabic ? "الرد باسم:" : "Reply as:"}
        </span>

        <div
          role="radiogroup"
          aria-label={isArabic ? "اختر اسم المتحدث" : "Choose responder name"}
          className="inline-flex items-center gap-1 rounded-lg border border-[#D8D3C8] dark:border-[#2C3630] bg-white dark:bg-[#141A17] p-0.5"
        >
          {responderOptions.map((opt) => {
            const active = responder === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => setResponder(opt.id)}
                className={`rounded-md border px-3 py-1 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? opt.activeClass
                    : "border-transparent text-[#52525B] dark:text-[#B8B4AA] hover:text-[#18181B] dark:hover:text-white"
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      </div>

      <div>
        <label className="block text-[11px] font-medium text-[#52525B] dark:text-[#B8B4AA] mb-1">
          {isArabic
            ? "الشاهد القرآني أو المرجع التفسيري (اختياري)"
            : "Referenced Verse or Tafsir Note (Optional)"}
        </label>
        <input
          type="text"
          maxLength={MAX_VERSE_LEN}
          value={referencedVerse}
          onChange={(e) => setReferencedVerse(e.target.value)}
          placeholder={
            isArabic
              ? "مثال: سورة النازعات · آية ١٨ (تفسير السعدي)"
              : "e.g. Surah An-Nazi'at · Verse 18 (Al-Sa'di)"
          }
          className="w-full rounded-lg border border-[#D8D3C8] dark:border-[#2C3630] bg-white dark:bg-[#141A17] px-3 py-1.5 text-xs text-[#18181B] dark:text-[#F4F1EA]"
        />
      </div>

      <div>
        <div className="flex items-center justify-between mb-1">
          <label className="text-[11px] font-medium text-[#52525B] dark:text-[#B8B4AA]">
            {isArabic ? "نص الرد اليدوي" : "Manual Reply"}
          </label>
          <span className="text-[11px] text-[#6B675E] dark:text-[#9CA3AF] tabular-nums">
            {replyText.length} / {MAX_REPLY_LEN}
          </span>
        </div>
        <textarea
          rows={3}
          maxLength={MAX_REPLY_LEN}
          value={replyText}
          onChange={(e) => setReplyText(e.target.value)}
          placeholder={
            isArabic
              ? "اكتب تعقيبك اليدوي على مشاركة المستمع..."
              : "Write your manual reply to this listener..."
          }
          className="w-full rounded-lg border border-[#D8D3C8] dark:border-[#2C3630] bg-white dark:bg-[#141A17] px-3 py-2 text-xs sm:text-sm text-[#18181B] dark:text-[#F4F1EA]"
        />
      </div>

      {error && (
        <div
          role="alert"
          className="flex items-center gap-2 rounded-lg border border-[#DC2626]/30 bg-[#DC2626]/10 px-3 py-2 text-xs text-[#991B1B] dark:text-[#FCA5A5]"
        >
          <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}

      <div className="flex items-center justify-end gap-2">
        <button
          type="button"
          onClick={onCancel}
          disabled={isSaving}
          className="inline-flex items-center gap-1 rounded-lg border border-[#D8D3C8] dark:border-[#2C3630] bg-white dark:bg-[#141A17] px-3 py-1.5 text-xs font-medium text-[#52525B] dark:text-[#B8B4AA] hover:text-[#18181B] dark:hover:text-white disabled:opacity-50"
        >
          <X className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{isArabic ? "إلغاء" : "Cancel"}</span>
        </button>

        <button
          type="submit"
          disabled={isSaving}
          className="inline-flex items-center gap-1.5 rounded-lg bg-[#14532D] dark:bg-[#1E6B3B] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#0F3F22] disabled:opacity-60"
        >
          {isSaving ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
          ) : (
            <Check className="h-3.5 w-3.5" aria-hidden="true" />
          )}
          <span>
            {isSaving
              ? isArabic
                ? "جاري الحفظ..."
                : "Saving..."
              : isArabic
              ? "حفظ الرد"
              : "Save Reply"}
          </span>
        </button>
      </div>
    </form>
  );
};
