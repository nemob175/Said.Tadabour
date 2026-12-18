import React, { useState } from "react";
import { Download, Smartphone, X } from "lucide-react";
import { usePWAInstall } from "../hooks/usePWAInstall";
import type { Language } from "../data/podcastData";

interface PWAInstallButtonProps {
  language: Language;
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({
  language,
}) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);
  const isArabic = language === "ar";

  if (isInstalled) {
    return null;
  }

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={() => void install()}
        className="inline-flex items-center gap-1.5 rounded-lg border border-[#14532D]/30 dark:border-[#86EFAC]/35 bg-[#EFF5F1] dark:bg-[#16221B] px-2.5 py-1.5 text-xs font-semibold text-[#14532D] dark:text-[#86EFAC] hover:bg-[#14532D] hover:text-white dark:hover:bg-[#1E6B3B] dark:hover:text-white transition-colors whitespace-nowrap"
      >
        <Download className="h-3.5 w-3.5" aria-hidden="true" />
        <span>{isArabic ? "تثبيت التطبيق" : "Install App"}</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          className="inline-flex items-center gap-1.5 rounded-lg border border-[#D8D3C8] dark:border-[#2C3630] bg-white dark:bg-[#0E1311] px-2.5 py-1.5 text-xs font-medium text-[#14532D] dark:text-[#86EFAC] hover:bg-[#EAE6DC] dark:hover:bg-[#1B2420] transition-colors whitespace-nowrap"
        >
          <Smartphone className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{isArabic ? "تثبيت للعمل أوفلاين" : "Install App"}</span>
        </button>

        {showIOSGuide && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
            <div className="w-full max-w-sm rounded-xl border border-[#E5E1D8] dark:border-[#242D28] bg-[#FAFAF8] dark:bg-[#141B18] p-6 shadow-xl space-y-4">
              <div className="flex items-center justify-between gap-3">
                <h3 className="font-serif text-lg font-bold text-[#18181B] dark:text-[#F4F1EA]">
                  {isArabic
                    ? "تثبيت التطبيق على iPhone / iPad"
                    : "Install on iPhone / iPad"}
                </h3>
                <button
                  type="button"
                  onClick={() => setShowIOSGuide(false)}
                  aria-label={isArabic ? "إغلاق" : "Close"}
                  className="rounded-md p-1 text-[#52525B] dark:text-[#A1A1AA] hover:bg-[#EAE6DC] dark:hover:bg-[#1B2420]"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>

              <ol className="space-y-2 text-sm text-[#3F3F46] dark:text-[#C4C0B6] leading-relaxed">
                <li>
                  {isArabic
                    ? "١. اضغط على زر المشاركة (Share) في شريط Safari."
                    : "1. Tap the Share button in the Safari toolbar."}
                </li>
                <li>
                  {isArabic
                    ? "٢. مرّر للأسفل واختر «إضافة إلى الشاشة الرئيسية» (Add to Home Screen)."
                    : "2. Scroll down and tap Add to Home Screen."}
                </li>
              </ol>

              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="w-full rounded-lg bg-[#14532D] dark:bg-[#1E6B3B] py-2 text-sm font-semibold text-white hover:bg-[#0F3F22]"
              >
                {isArabic ? "حسناً" : "Got it"}
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
};
