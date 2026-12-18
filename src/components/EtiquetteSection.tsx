import React, { useState } from "react";
import { Mic } from "lucide-react";
import {
  ISLAMIC_ETIQUETTE_RULES,
  STUDIO_MEDIA,
  type Language,
} from "../data/podcastData";

interface EtiquetteSectionProps {
  language: Language;
}

export const EtiquetteSection: React.FC<EtiquetteSectionProps> = ({
  language,
}) => {
  const isArabic = language === "ar";
  const [imgError, setImgError] = useState(false);
  const rules = ISLAMIC_ETIQUETTE_RULES[language];

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 py-8 lg:py-10">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
        <div className="lg:col-span-5 flex flex-col">
          <div className="relative flex-1 overflow-hidden rounded-xl border border-[#E5E1D8] dark:border-[#242D28] bg-[#EAE6DC] dark:bg-[#161D1A] min-h-[260px]">
            {!imgError ? (
              <img
                src={STUDIO_MEDIA.videoStudio.wide}
                alt={
                  isArabic
                    ? "استوديو عمر وسلمى بالهوية الإسلامية"
                    : "Omar and Salma in an Islamic-identity podcast studio"
                }
                referrerPolicy="no-referrer"
                onError={() => setImgError(true)}
                className="h-full w-full object-cover lg:absolute lg:inset-0"
              />
            ) : (
              <div className="flex h-full min-h-[260px] flex-col items-center justify-center gap-2 p-6 text-center">
                <Mic className="h-8 w-8 text-[#14532D] dark:text-[#86EFAC]" />
              </div>
            )}
          </div>
          <p className="mt-2.5 text-xs text-[#6B675E] dark:text-[#9CA3AF]">
            {isArabic
              ? "حوار شبابي ملتزم بالآداب الإسلامية والوقار العلمي في جميع الحلقات."
              : "Every episode is presented with modest Islamic etiquette and scholarly care."}
          </p>
        </div>

        <div className="lg:col-span-7 flex flex-col justify-center">
          <p className="text-xs font-medium text-[#926C2C] dark:text-[#D4AF6A]">
            {isArabic ? "منهجية البرنامج" : "Podcast Etiquette"}
          </p>
          <h2 className="mt-1.5 font-serif text-2xl sm:text-3xl font-bold text-[#18181B] dark:text-[#F4F1EA]">
            {isArabic
              ? "الآداب الإسلامية المعتمدة في حوار عمر وسلمى"
              : "Islamic Etiquette in Omar & Salma's Dialogue"}
          </h2>
          <p className="mt-2 text-sm sm:text-base leading-relaxed text-[#52525B] dark:text-[#B8B4AA]">
            {isArabic
              ? "صُمّم الحوار ليجمع بين القرب من وجدان الشباب وبين الالتزام التام بوقار الخطاب القرآني وضوابط التخاطب الشرعي."
              : "Our episodes bring together warm, clear language for youth and complete respect for Islamic speech manners and authentic Tafsir."}
          </p>

          <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
            {rules.map((rule, idx) => (
              <div
                key={rule.id}
                className="rounded-xl border border-[#E5E1D8] dark:border-[#242D28] bg-[#F5F3EE] dark:bg-[#141B18] p-4"
              >
                <div className="text-xs font-semibold text-[#14532D] dark:text-[#86EFAC] tabular-nums">
                  {String(idx + 1).padStart(2, "0")}. {rule.title}
                </div>
                <p className="mt-1.5 text-sm leading-relaxed text-[#3F3F46] dark:text-[#D4D0C7]">
                  {rule.description}
                </p>
                <p className="mt-2 text-xs font-serif text-[#6B675E] dark:text-[#9CA3AF]">
                  {rule.evidence}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
