import React, { useEffect, useMemo, useRef, useState } from "react";
import type { PodcastChapter } from "../data/podcastData";
import {
  ENGLISH_WORD_TIMINGS,
  type TimedWord,
} from "../data/englishWordTimings";

interface LiveTranscriptBarProps {
  chapter: PodcastChapter;
  audioRef: React.RefObject<HTMLAudioElement | null>;
  audioDuration: number;
  isPlaying: boolean;
}

function buildFallbackWords(
  chapter: PodcastChapter,
  duration: number
): TimedWord[] {
  const tokens: Array<{ w: string; sp: "O" | "S" }> = [];
  for (const turn of chapter.turns) {
    const sp: "O" | "S" = turn.speaker === "سلمى" ? "S" : "O";
    for (const w of turn.text.split(/\s+/).filter(Boolean)) {
      tokens.push({ w, sp });
    }
  }
  const totalWeight = tokens.reduce(
    (sum, t) => sum + Math.max(2, t.w.replace(/[^a-zA-Z0-9]/g, "").length),
    0
  );
  const safeDur = duration > 0 ? duration : Math.max(10, tokens.length * 0.36);
  let cursor = 0;
  return tokens.map((t) => {
    const weight = Math.max(2, t.w.replace(/[^a-zA-Z0-9]/g, "").length);
    const span = (weight / Math.max(1, totalWeight)) * safeDur;
    const s = cursor;
    cursor += span;
    return { w: t.w, s, e: cursor, sp: t.sp };
  });
}

function findWordIndices(
  words: TimedWord[],
  time: number
): { activeIdx: number; spokenIdx: number } {
  if (words.length === 0) return { activeIdx: -1, spokenIdx: -1 };
  let lo = 0;
  let hi = words.length - 1;
  let spokenIdx = -1;

  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    if (words[mid].s <= time) {
      spokenIdx = mid;
      lo = mid + 1;
    } else {
      hi = mid - 1;
    }
  }

  if (spokenIdx === -1) {
    return { activeIdx: -1, spokenIdx: -1 };
  }

  const candidate = words[spokenIdx];
  const isInside = time <= candidate.e + 0.14;
  return {
    activeIdx: isInside ? spokenIdx : -1,
    spokenIdx,
  };
}

export const LiveTranscriptBar: React.FC<LiveTranscriptBarProps> = ({
  chapter,
  audioRef,
  audioDuration,
  isPlaying,
}) => {
  const words = useMemo<TimedWord[]>(() => {
    const aligned = ENGLISH_WORD_TIMINGS[chapter.id]?.words;
    if (aligned && aligned.length > 0) return aligned;
    return buildFallbackWords(chapter, audioDuration);
  }, [chapter, audioDuration]);

  const [currentTime, setCurrentTime] = useState(
    () => audioRef.current?.currentTime ?? 0
  );
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const anchorWordRef = useRef<HTMLButtonElement | null>(null);
  const lastScrollLineTopRef = useRef<number>(-1);

  // High-frequency 60fps sync against the actual HTMLAudioElement clock
  useEffect(() => {
    if (!isPlaying) return;
    let rafId = 0;

    const tick = () => {
      const audio = audioRef.current;
      if (audio) {
        setCurrentTime(audio.currentTime);
      }
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [isPlaying, audioRef]);

  const { activeIdx, spokenIdx } = useMemo(
    () => findWordIndices(words, currentTime),
    [words, currentTime]
  );

  const scrollAnchorIdx = activeIdx !== -1 ? activeIdx : spokenIdx;

  // Keep the active spoken word vertically centered inside the ~1.8 cm box
  useEffect(() => {
    const container = scrollContainerRef.current;
    const wordEl = anchorWordRef.current;
    if (!container || !wordEl) return;

    const lineTop = wordEl.offsetTop;
    if (lineTop === lastScrollLineTopRef.current) return;
    lastScrollLineTopRef.current = lineTop;

    const targetTop = Math.max(
      0,
      lineTop - container.clientHeight / 2 + wordEl.offsetHeight / 2
    );
    container.scrollTo({ top: targetTop, behavior: "smooth" });
  }, [scrollAnchorIdx]);

  // Reset scroll tracker when chapter changes
  useEffect(() => {
    lastScrollLineTopRef.current = -1;
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTop = 0;
    }
  }, [chapter.id]);

  function handleSeekToWord(startSec: number) {
    const audio = audioRef.current;
    if (!audio) return;
    audio.currentTime = startSec;
    setCurrentTime(startSec);
  }

  return (
    <div
      dir="ltr"
      aria-live="polite"
      aria-label="Synchronized English transcript"
      className="relative mt-2 h-[68px] overflow-hidden rounded-lg border border-[#14532D]/30 dark:border-[#86EFAC]/25 bg-[#F5F3EE] dark:bg-[#101814] shadow-inner"
    >
      {/* Subtle top and bottom edge fades for smooth scrolling text */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 z-10 h-2 bg-gradient-to-b from-[#F5F3EE] dark:from-[#101814] to-transparent"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-2 bg-gradient-to-t from-[#F5F3EE] dark:from-[#101814] to-transparent"
      />

      <div
        ref={scrollContainerRef}
        className="h-full overflow-y-auto px-3 py-2 text-[13.5px] leading-[1.9] tracking-[0.005em] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        <div className="flex flex-wrap items-baseline gap-x-1 gap-y-0.5 py-0.5">
          {words.map((item, idx) => {
            const isActive = idx === activeIdx;
            const isSpoken = idx < spokenIdx;
            const isSpeakerStart =
              idx === 0 || words[idx - 1].sp !== item.sp;
            const isSalma = item.sp === "S";

            return (
              <React.Fragment key={`${chapter.id}-${idx}`}>
                {isSpeakerStart && item.sp && (
                  <span
                    className={`mr-1 inline-block select-none text-[10px] font-bold uppercase tracking-wider ${
                      isSalma
                        ? "text-[#926C2C] dark:text-[#E2C07D]"
                        : "text-[#14532D] dark:text-[#86EFAC]"
                    }`}
                  >
                    {isSalma ? "Salma:" : "Omar:"}
                  </span>
                )}
                <button
                  ref={idx === scrollAnchorIdx ? anchorWordRef : undefined}
                  type="button"
                  onClick={() => handleSeekToWord(item.s)}
                  className={`cursor-pointer rounded px-[3px] py-[1px] text-left transition-colors duration-100 ${
                    isActive
                      ? "bg-[#14532D] text-white dark:bg-[#22C55E] dark:text-[#08120C] font-semibold shadow-sm"
                      : isSpoken
                      ? "text-[#18181B] dark:text-[#EDEAE3] font-medium hover:bg-[#14532D]/10 dark:hover:bg-[#86EFAC]/10"
                      : "text-[#78716C] dark:text-[#7E8983] hover:text-[#18181B] dark:hover:text-[#EDEAE3]"
                  }`}
                >
                  {item.w}
                </button>
              </React.Fragment>
            );
          })}
        </div>
      </div>
    </div>
  );
};
