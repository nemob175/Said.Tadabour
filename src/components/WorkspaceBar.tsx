import React from "react";
import { Globe, Moon, Sun, BookOpen } from "lucide-react";
import {
  SURAHS_CATALOG,
  UI_COPY,
  type Language,
} from "../data/podcastData";
import type { AppTab } from "./Navbar";
import { PWAInstallButton } from "./PWAInstallButton";

interface WorkspaceBarProps {
  language: Language;
  onChangeLanguage: (lang: Language) => void;
  selectedSurahId: string;
  onChangeSurah: (surahId: string) => void;
  isDark: boolean;
  onToggleTheme: () => void;
  activeTab: AppTab;
  onSelectTab: (tab: AppTab) => void;
}

export const WorkspaceBar: React.FC<WorkspaceBarProps> = ({
  language,
  onChangeLanguage,
  selectedSurahId,
  onChangeSurah,
  isDark,
  onToggleTheme,
  activeTab,
  onSelectTab,
}) => {
  const copy = UI_COPY[language];
  const tabs: Array<{ id: AppTab; label: string }> = [
    { id: "listen", label: copy.tabs.listen },
    { id: "tafsir", label: copy.tabs.tafsir },
    { id: "reflections", label: copy.tabs.reflections },
    { id: "etiquette", label: copy.tabs.etiquette },
    { id: "analytics", label: copy.tabs.analytics },
  ];

  return (
    <div className="border-b border-[#E5E1D8] dark:border-[#242D28] bg-[#F5F3EE] dark:bg-[#131916]">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 py-3 flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          {/* Surah Selector */}
          <div className="flex items-center gap-2.5 min-w-0">
            <BookOpen
              className="h-4 w-4 shrink-0 text-[#14532D] dark:text-[#86EFAC]"
              aria-hidden="true"
            />
            <label
              htmlFor="surah-selector"
              className="text-xs font-medium text-[#52525B] dark:text-[#B8B4AA] whitespace-nowrap"
            >
              {copy.surahSelectLabel}:
            </label>
            <select
              id="surah-selector"
              value={selectedSurahId}
              onChange={(e) => onChangeSurah(e.target.value)}
              className="rounded-lg border border-[#D8D3C8] dark:border-[#2C3630] bg-white dark:bg-[#0E1311] px-3 py-1.5 text-xs sm:text-sm font-semibold text-[#18181B] dark:text-[#F4F1EA] focus:outline-none focus:ring-2 focus:ring-[#14532D]"
            >
              {SURAHS_CATALOG.map((surah) => (
                <option key={surah.id} value={surah.id}>
                  {surah[language].name} · {surah[language].episodeLabel}
                </option>
              ))}
            </select>
          </div>

          {/* Language Switch, Install PWA & Theme Toggle */}
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <PWAInstallButton language={language} />

            <div
              role="group"
              aria-label={copy.languageLabel}
              className="inline-flex items-center rounded-lg border border-[#D8D3C8] dark:border-[#2C3630] bg-white dark:bg-[#0E1311] p-0.5"
            >
              <Globe
                className="mx-1.5 h-3.5 w-3.5 text-[#6B675E] dark:text-[#9CA3AF]"
                aria-hidden="true"
              />
              <button
                type="button"
                onClick={() => onChangeLanguage("ar")}
                className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap ${
                  language === "ar"
                    ? "bg-[#14532D] text-white"
                    : "text-[#52525B] dark:text-[#A1A1AA] hover:text-[#18181B] dark:hover:text-white"
                }`}
              >
                العربية
              </button>
              <button
                type="button"
                onClick={() => onChangeLanguage("en")}
                className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap ${
                  language === "en"
                    ? "bg-[#14532D] text-white"
                    : "text-[#52525B] dark:text-[#A1A1AA] hover:text-[#18181B] dark:hover:text-white"
                }`}
              >
                English (US)
              </button>
            </div>

            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={isDark ? copy.lightMode : copy.darkMode}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#D8D3C8] dark:border-[#2C3630] bg-white dark:bg-[#0E1311] px-2.5 py-1.5 text-xs font-medium text-[#52525B] dark:text-[#B8B4AA] hover:text-[#18181B] dark:hover:text-white transition-colors whitespace-nowrap"
            >
              {isDark ? (
                <>
                  <Sun className="h-3.5 w-3.5" aria-hidden="true" />
                  <span className="hidden sm:inline">{copy.lightMode}</span>
                </>
              ) : (
                <>
                  <Moon className="h-3.5 w-3.5" aria-hidden="true" />
                  <span className="hidden sm:inline">{copy.darkMode}</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Mobile Tab Strip */}
        <div
          role="tablist"
          aria-label={language === "ar" ? "الأقسام" : "Sections"}
          className="flex md:hidden items-center gap-1.5 overflow-x-auto pt-1"
        >
          {tabs.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                role="tab"
                aria-selected={isActive}
                type="button"
                onClick={() => onSelectTab(tab.id)}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 border transition-colors ${
                  isActive
                    ? "bg-[#14532D] text-white border-[#14532D]"
                    : "bg-white dark:bg-[#0E1311] text-[#52525B] dark:text-[#B8B4AA] border-[#D8D3C8] dark:border-[#2C3630]"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
