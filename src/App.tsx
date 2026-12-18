/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useMemo, useState } from "react";
import { Navbar, type AppTab } from "./components/Navbar";
import { WorkspaceBar } from "./components/WorkspaceBar";
import { ListenWatchView } from "./components/ListenWatchView";
import { TafsirView } from "./components/TafsirView";
import { ListenerCommentsSection } from "./components/ListenerCommentsSection";
import { EtiquetteSection } from "./components/EtiquetteSection";
import { AnalyticsView } from "./components/AnalyticsView";
import { OfflineIndicator } from "./components/OfflineIndicator";
import {
  SURAHS_CATALOG,
  UI_COPY,
  type Language,
} from "./data/podcastData";
import {
  recordSiteVisitOncePerSession,
  trackItemClick,
} from "./services/firestoreService";

const THEME_KEY = "athar_tadabbur_theme_v1";
const LANG_KEY = "athar_tadabbur_lang_v1";

export default function App() {
  const [language, setLanguage] = useState<Language>(() => {
    try {
      const saved = localStorage.getItem(LANG_KEY);
      return saved === "en" ? "en" : "ar";
    } catch {
      return "ar";
    }
  });

  const [isDark, setIsDark] = useState<boolean>(() => {
    try {
      return localStorage.getItem(THEME_KEY) === "dark";
    } catch {
      return false;
    }
  });

  const [selectedSurahId, setSelectedSurahId] = useState<string>(
    SURAHS_CATALOG[0].id
  );
  const [activeTab, setActiveTab] = useState<AppTab>("listen");
  const [playTrigger, setPlayTrigger] = useState(0);

  useEffect(() => {
    void recordSiteVisitOncePerSession();
  }, []);

  const currentSurahItem = useMemo(
    () =>
      SURAHS_CATALOG.find((s) => s.id === selectedSurahId) ?? SURAHS_CATALOG[0],
    [selectedSurahId]
  );

  const localizedSurah = currentSurahItem[language];

  const chaptersForSurah = localizedSurah.chapters;

  const [activeChapterId, setActiveChapterId] = useState<string>(
    localizedSurah.chapters[0].id
  );

  // Reset active chapter when surah or language switches
  useEffect(() => {
    setActiveChapterId(localizedSurah.chapters[0].id);
  }, [selectedSurahId, language, localizedSurah.chapters]);

  // Sync HTML dir/lang with chosen podcast language
  useEffect(() => {
    document.documentElement.lang = language;
    document.documentElement.dir = language === "ar" ? "rtl" : "ltr";
    try {
      localStorage.setItem(LANG_KEY, language);
    } catch {
      // Ignore storage error
    }
  }, [language]);

  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
    try {
      localStorage.setItem(THEME_KEY, isDark ? "dark" : "light");
    } catch {
      // Ignore storage error
    }
  }, [isDark]);

  function handleSelectTab(tab: AppTab) {
    setActiveTab(tab);
    void trackItemClick({
      itemId: `tab_${tab}`,
      category: "tab",
      label: UI_COPY[language].tabs[tab],
    });
  }

  function handleChangeSurah(surahId: string) {
    setSelectedSurahId(surahId);
    const chosen = SURAHS_CATALOG.find((s) => s.id === surahId);
    void trackItemClick({
      itemId: `surah_${surahId}`,
      category: "surah",
      surahId,
      label: chosen ? chosen[language].name : surahId,
    });
  }

  function handlePlayEpisode() {
    setActiveTab("listen");
    setPlayTrigger((prev) => prev + 1);
    void trackItemClick({
      itemId: "cta_play_episode",
      category: "action",
      surahId: selectedSurahId,
      label: `${UI_COPY[language].ctaPlay} — ${localizedSurah.name}`,
    });
  }

  const copy = UI_COPY[language];

  return (
    <div className="min-h-screen flex flex-col bg-[#FAFAF8] dark:bg-[#0E1311] text-[#18181B] dark:text-[#EDEAE3] transition-colors">
      <Navbar
        language={language}
        activeTab={activeTab}
        onSelectTab={handleSelectTab}
        onPlayEpisode={handlePlayEpisode}
      />

      <WorkspaceBar
        language={language}
        onChangeLanguage={setLanguage}
        selectedSurahId={selectedSurahId}
        onChangeSurah={handleChangeSurah}
        isDark={isDark}
        onToggleTheme={() => setIsDark((prev) => !prev)}
        activeTab={activeTab}
        onSelectTab={handleSelectTab}
      />

      <main className="flex-1">
        {activeTab === "listen" && (
          <ListenWatchView
            language={language}
            surahId={selectedSurahId}
            surahData={localizedSurah}
            coverImage={currentSurahItem.coverImage}
            chapters={chaptersForSurah}
            activeChapterId={activeChapterId}
            onSelectChapter={setActiveChapterId}
            playTrigger={playTrigger}
            onGoToReflections={() => handleSelectTab("reflections")}
          />
        )}

        {activeTab === "tafsir" && (
          <TafsirView language={language} surahData={localizedSurah} />
        )}

        {activeTab === "reflections" && (
          <ListenerCommentsSection
            language={language}
            surahId={selectedSurahId}
            surahData={localizedSurah}
          />
        )}

        {activeTab === "etiquette" && <EtiquetteSection language={language} />}

        {activeTab === "analytics" && <AnalyticsView language={language} />}
      </main>

      <footer className="border-t border-[#E5E1D8] dark:border-[#242D28] bg-[#FAFAF8] dark:bg-[#0E1311] py-6">
        <div className="mx-auto flex max-w-6xl flex-col sm:flex-row items-center justify-between gap-3 px-4 sm:px-6 text-xs text-[#6B675E] dark:text-[#9CA3AF]">
          <p className="font-serif text-sm font-bold text-[#14532D] dark:text-[#86EFAC]">
            {copy.footerTagline}
          </p>
          <span>{copy.footerSources}</span>
        </div>
      </footer>
      <OfflineIndicator language={language} />
    </div>
  );
}
