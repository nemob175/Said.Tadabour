import React from "react";
import { Play } from "lucide-react";
import { UI_COPY, type Language } from "../data/podcastData";

export type AppTab =
  | "listen"
  | "tafsir"
  | "reflections"
  | "etiquette"
  | "analytics";

interface NavbarProps {
  language: Language;
  activeTab: AppTab;
  onSelectTab: (tab: AppTab) => void;
  onPlayEpisode: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  language,
  activeTab,
  onSelectTab,
  onPlayEpisode,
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
    <header className="sticky top-0 z-40 border-b border-[#E5E1D8] dark:border-[#242D28] bg-[#FAFAF8]/95 dark:bg-[#0E1311]/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-8 px-4 sm:px-6 py-3.5">
        <button
          type="button"
          onClick={() => onSelectTab("listen")}
          className="text-xl font-bold tracking-tight text-[#14532D] dark:text-[#86EFAC] whitespace-nowrap shrink-0 font-serif text-start"
        >
          {copy.brand}
        </button>

        <nav
          aria-label={language === "ar" ? "التنقل الرئيسي" : "Main navigation"}
          className="hidden md:flex items-center gap-6 text-sm font-medium"
        >
          {tabs.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => onSelectTab(tab.id)}
                className={`whitespace-nowrap shrink-0 pb-0.5 transition-colors border-b-2 ${
                  isActive
                    ? "border-[#14532D] dark:border-[#86EFAC] text-[#18181B] dark:text-[#FAF9F6] font-semibold"
                    : "border-transparent text-[#52525B] dark:text-[#A1A1AA] hover:text-[#18181B] dark:hover:text-[#FAF9F6]"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </nav>

        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onPlayEpisode}
            className="inline-flex items-center gap-2 rounded-lg bg-[#14532D] dark:bg-[#1E6B3B] px-4 py-2 text-xs sm:text-sm font-medium text-white hover:bg-[#0F3F22] dark:hover:bg-[#15522C] transition-colors whitespace-nowrap shrink-0"
          >
            <Play className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
            <span>{copy.ctaPlay}</span>
          </button>
        </div>
      </div>
    </header>
  );
};
