import React from "react";
import { WifiOff } from "lucide-react";
import { useOnlineStatus } from "../hooks/useOnlineStatus";
import type { Language } from "../data/podcastData";

interface OfflineIndicatorProps {
  language: Language;
}

export const OfflineIndicator: React.FC<OfflineIndicatorProps> = ({
  language,
}) => {
  const isOnline = useOnlineStatus();
  const isArabic = language === "ar";

  if (isOnline) return null;

  return (
    <div
      role="status"
      className="fixed bottom-4 start-4 z-50 flex items-center gap-2 rounded-lg border border-[#D4AF6A]/40 bg-[#14532D] px-3.5 py-2 text-xs font-medium text-[#FAF9F6] shadow-lg"
    >
      <WifiOff className="h-3.5 w-3.5 text-[#E2C07D] shrink-0" aria-hidden="true" />
      <span>
        {isArabic
          ? "وضع بدون إنترنت — الصوتيات المحفوظة والمحتوى يعملان محلياً"
          : "Offline Mode — Saved MP3 chapters and Tafsir are ready"}
      </span>
    </div>
  );
};
