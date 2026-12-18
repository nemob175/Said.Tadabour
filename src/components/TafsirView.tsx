import React, { useMemo, useState } from "react";
import {
  UI_COPY,
  type Language,
  type LocalizedSurahData,
  type TafsirEntry,
} from "../data/podcastData";
import { trackItemClick } from "../services/firestoreService";

interface TafsirViewProps {
  language: Language;
  surahData: LocalizedSurahData;
}

export const TafsirView: React.FC<TafsirViewProps> = ({
  language,
  surahData,
}) => {
  const copy = UI_COPY[language];
  const isArabic = language === "ar";
  const [selectedBook, setSelectedBook] = useState<string>("all");

  const filteredTafsirs = useMemo(() => {
    if (selectedBook === "all") return surahData.tafsirs;
    return surahData.tafsirs.filter((t) => t.bookKey === selectedBook);
  }, [surahData.tafsirs, selectedBook]);

  const filterButtons = [
    { key: "all", label: copy.allBooks },
    { key: "ibn_kathir", label: isArabic ? "ابن كثير" : "Ibn Kathir" },
    { key: "sadi", label: isArabic ? "السعدي" : "Al-Sa'di" },
    { key: "tabari", label: isArabic ? "الطبري" : "Al-Tabari" },
    { key: "qurtubi", label: isArabic ? "القرطبي" : "Al-Qurtubi" },
  ];

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 py-8 lg:py-10 space-y-8">
      {/* Verses Card */}
      <div className="rounded-xl border border-[#E5E1D8] dark:border-[#242D28] bg-[#F5F3EE] dark:bg-[#141B18] p-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E5E1D8] dark:border-[#242D28] pb-3 mb-5">
          <h2 className="font-serif text-xl sm:text-2xl font-bold text-[#18181B] dark:text-[#F4F1EA]">
            {copy.versesHeading} · {surahData.name}
          </h2>
          <span className="text-xs text-[#6B675E] dark:text-[#9CA3AF] tabular-nums">
            {surahData.versesRange}
          </span>
        </div>

        <div className="space-y-4">
          {surahData.verses.map((v) => (
            <div
              key={v.number}
              className="rounded-lg border border-[#E5E1D8] dark:border-[#242D28] bg-[#FAFAF8] dark:bg-[#101613] p-4"
            >
              <p
                dir="rtl"
                className="quran-text text-xl sm:text-2xl text-[#18181B] dark:text-[#F4F1EA] text-right"
              >
                {v.arabicText}{" "}
                <span className="mx-1 text-base font-bold text-[#14532D] dark:text-[#86EFAC]">
                  ﴿{v.displayNumber}﴾
                </span>
              </p>
              {!isArabic && v.englishTranslation && (
                <p className="mt-2 text-sm sm:text-base text-[#4A4842] dark:text-[#B8B4AA]">
                  {v.number}. {v.englishTranslation}
                </p>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Classical Tafsir Section */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h2 className="font-serif text-xl sm:text-2xl font-bold text-[#18181B] dark:text-[#F4F1EA]">
            {copy.tafsirHeading}
          </h2>

          <div className="flex flex-wrap gap-1.5" role="group" aria-label={copy.tafsirHeading}>
            {filterButtons.map((btn) => (
              <button
                key={btn.key}
                type="button"
                onClick={() => {
                  setSelectedBook(btn.key);
                  void trackItemClick({
                    itemId: `tafsir_filter_${btn.key}`,
                    category: "tafsir",
                    label: `${btn.label} (${surahData.name})`,
                  });
                }}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                  selectedBook === btn.key
                    ? "bg-[#14532D] text-white"
                    : "bg-[#F2F0EB] dark:bg-[#161D1A] text-[#52525B] dark:text-[#B8B4AA] border border-[#E5E1D8] dark:border-[#242D28]"
                }`}
              >
                {btn.label}
              </button>
            ))}
          </div>
        </div>

        {filteredTafsirs.length === 0 ? (
          <div className="rounded-xl border border-dashed border-[#D8D3C8] dark:border-[#2C3630] p-6 text-center text-sm text-[#6B675E] dark:text-[#9CA3AF]">
            {isArabic
              ? "لا توجد مقتطفات مصنفة لهذا الكتاب في السورة المختارة بعد. اختر «الكل» لعرض المصادر المتوفرة."
              : "No excerpt filtered for this scholar on the selected Surah yet. Choose 'All' to view available references."}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredTafsirs.map((entry: TafsirEntry) => (
              <article
                key={entry.id}
                className="rounded-xl border border-[#E5E1D8] dark:border-[#242D28] bg-white dark:bg-[#141A17] p-5 space-y-2.5"
              >
                <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-[#926C2C] dark:text-[#D4AF6A]">
                  <span>{entry.book}</span>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums">{entry.verseRange}</span>
                </div>
                <p className="text-xs text-[#6B675E] dark:text-[#9CA3AF]">
                  {entry.bookFullTitle} — {entry.scholar}
                </p>
                <blockquote className="tafsir-text text-sm sm:text-base text-[#18181B] dark:text-[#EAE6DD]">
                  {entry.excerpt}
                </blockquote>
                <p className="pt-2.5 border-t border-[#E5E1D8] dark:border-[#242D28] text-xs leading-relaxed text-[#14532D] dark:text-[#86EFAC]">
                  {isArabic ? "الوقفة الشبابية: " : "Youth Takeaway: "}
                  {entry.youthTakeaway}
                </p>
              </article>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
