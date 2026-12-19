import "dotenv/config";
import { execFile } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";
import { GoogleGenAI } from "@google/genai";
import { SURAHS_CATALOG } from "../src/data/podcastData.ts";

const execFileAsync = promisify(execFile);
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const CHAPTERS_DIR = path.resolve(__dirname, "..", "public", "audio", "chapters");
const OUT_FILE = path.resolve(__dirname, "..", "src", "data", "englishWordTimings.ts");

interface WordTiming {
  w: string;
  s: number;
  e: number;
  sp?: "O" | "S";
}

interface SilenceInterval {
  start: number;
  end: number;
}

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: { "User-Agent": "aistudio-build" },
  },
});

async function getDuration(filePath: string): Promise<number> {
  const { stdout } = await execFileAsync("ffprobe", [
    "-v",
    "error",
    "-show_entries",
    "format=duration",
    "-of",
    "default=noprint_wrappers=1:nokey=1",
    filePath,
  ]);
  return Number(stdout.trim()) || 0;
}

async function getSilences(filePath: string): Promise<SilenceInterval[]> {
  const { stderr } = await execFileAsync("ffmpeg", [
    "-hide_banner",
    "-i",
    filePath,
    "-af",
    "silencedetect=noise=-35dB:d=0.22",
    "-f",
    "null",
    "-",
  ]);
  const silences: SilenceInterval[] = [];
  let pendingStart: number | null = null;
  for (const line of stderr.split("\n")) {
    const startMatch = line.match(/silence_start:\s*([0-9.]+)/);
    if (startMatch) {
      pendingStart = Number(startMatch[1]);
    }
    const endMatch = line.match(/silence_end:\s*([0-9.]+)/);
    if (endMatch && pendingStart !== null) {
      silences.push({ start: pendingStart, end: Number(endMatch[1]) });
      pendingStart = null;
    }
  }
  return silences;
}

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

function normalizeToken(s: string): string {
  return s.toLowerCase().replace(/[^a-z0-9]/g, "");
}

function alignWordsToTurns(
  turns: Array<{ speaker: string; text: string }>,
  rawWords: Array<{ w: string; s: number; e: number }>,
  duration: number,
  silences: SilenceInterval[]
): WordTiming[] {
  const expected: Array<{ w: string; sp: "O" | "S" }> = [];
  for (const turn of turns) {
    const sp: "O" | "S" = turn.speaker === "سلمى" ? "S" : "O";
    const tokens = turn.text.split(/\s+/).filter(Boolean);
    for (const tok of tokens) {
      expected.push({ w: tok, sp });
    }
  }

  // Exact match fast path
  let aligned: WordTiming[] = [];
  if (rawWords.length === expected.length) {
    aligned = expected.map((item, idx) => ({
      w: item.w,
      s: rawWords[idx].s,
      e: rawWords[idx].e,
      sp: item.sp,
    }));
  } else {
    // Two-pointer fuzzy alignment to preserve exact UI text tokens
    let r = 0;
    const rawMatched: Array<{ s: number; e: number } | null> = new Array(
      expected.length
    ).fill(null);

    for (let i = 0; i < expected.length; i++) {
      const target = normalizeToken(expected[i].w);
      let found = -1;
      for (let j = r; j < Math.min(rawWords.length, r + 5); j++) {
        if (normalizeToken(rawWords[j].w) === target) {
          found = j;
          break;
        }
      }
      if (found !== -1) {
        rawMatched[i] = { s: rawWords[found].s, e: rawWords[found].e };
        r = found + 1;
      }
    }

    // Interpolate any unmatched words smoothly between neighbors
    for (let i = 0; i < expected.length; i++) {
      if (!rawMatched[i]) {
        let prevIdx = i - 1;
        while (prevIdx >= 0 && !rawMatched[prevIdx]) prevIdx--;
        let nextIdx = i + 1;
        while (nextIdx < expected.length && !rawMatched[nextIdx]) nextIdx++;
        const startBound = prevIdx >= 0 ? rawMatched[prevIdx]!.e : 0;
        const endBound = nextIdx < expected.length ? rawMatched[nextIdx]!.s : duration;
        const spanCount = nextIdx - prevIdx - 1;
        const pos = i - prevIdx - 1;
        const step = Math.max(0.05, (endBound - startBound) / Math.max(1, spanCount));
        rawMatched[i] = {
          s: startBound + step * pos,
          e: startBound + step * (pos + 1),
        };
      }
    }

    aligned = expected.map((item, idx) => ({
      w: item.w,
      s: rawMatched[idx]!.s,
      e: rawMatched[idx]!.e,
      sp: item.sp,
    }));
  }

  // Clamp and ensure strictly monotonic timestamps
  let prevEnd = 0;
  for (let i = 0; i < aligned.length; i++) {
    let s = Math.max(prevEnd, Math.min(duration - 0.05, aligned[i].s));
    let e = Math.max(s + 0.04, Math.min(duration, aligned[i].e));
    aligned[i].s = s;
    aligned[i].e = e;
    prevEnd = e;
  }

  // Snap major phrase gaps (>= 0.25s) to real acoustic silence boundaries when close
  for (let i = 0; i < aligned.length - 1; i++) {
    const gap = aligned[i + 1].s - aligned[i].e;
    if (gap < 0.22) continue;
    const mid = (aligned[i].e + aligned[i + 1].s) / 2;
    let bestSilence: SilenceInterval | null = null;
    let bestDist = 0.45;
    for (const sil of silences) {
      const silMid = (sil.start + sil.end) / 2;
      const dist = Math.abs(silMid - mid);
      if (dist < bestDist) {
        bestDist = dist;
        bestSilence = sil;
      }
    }
    if (bestSilence) {
      // Only snap if monotonicity stays intact
      if (bestSilence.start > aligned[i].s + 0.08 && bestSilence.end < aligned[i + 1].e - 0.08) {
        aligned[i].e = bestSilence.start;
        aligned[i + 1].s = bestSilence.end;
      }
    }
  }

  return aligned.map((item) => ({
    w: item.w,
    s: round2(item.s),
    e: round2(item.e),
    sp: item.sp,
  }));
}

async function generateTimingForChapter(
  chapterId: string,
  turns: Array<{ speaker: string; text: string }>
): Promise<{ duration: number; words: WordTiming[]; rawCount: number; expCount: number }> {
  const filePath = path.resolve(CHAPTERS_DIR, `${chapterId}.mp3`);
  const duration = await getDuration(filePath);
  const silences = await getSilences(filePath);
  const b64 = fs.readFileSync(filePath).toString("base64");

  const fullText = turns.map((t) => t.text.trim()).join(" ");
  const expCount = fullText.split(/\s+/).filter(Boolean).length;

  const silenceHint =
    silences.length > 0
      ? `Detected real silence intervals (seconds): ${silences
          .map((s) => `${s.start.toFixed(2)}-${s.end.toFixed(2)}`)
          .join(", ")}.`
      : "";

  const prompt = [
    `Provide exact start (s) and end (e) timestamps in seconds (2 decimal places) for every spoken word in this ${duration.toFixed(2)}s podcast audio.`,
    `Note: Islamic Arabic phrases (like As-salamu alaykum wa rahmatullahi wa barakatuh, Wa alaykum as-salam, A'udhu billah, Surah names, scholar names) are pronounced in Arabic, so align those transliterated words accurately to when the Arabic phrase is actually spoken.`,
    silenceHint,
    `Return ONE entry for each word in the exact order below (total ${expCount} words), keeping each word token exactly as written:`,
    `"${fullText}"`,
  ]
    .filter(Boolean)
    .join(" ");

  const response = await ai.interactions.create({
    model: "gemini-helium",
    input: [
      { type: "audio", mime_type: "audio/mp3", data: b64 },
      { type: "text", text: prompt },
    ],
    response_format: {
      type: "text",
      mime_type: "application/json",
      schema: {
        type: "object",
        properties: {
          words: {
            type: "array",
            items: {
              type: "object",
              properties: {
                w: { type: "string" },
                s: { type: "number" },
                e: { type: "number" },
              },
              required: ["w", "s", "e"],
            },
          },
        },
        required: ["words"],
      },
    },
    store: false,
  });

  const parsed = JSON.parse(response.output_text || '{"words":[]}') as {
    words: Array<{ w: string; s: number; e: number }>;
  };

  const words = alignWordsToTurns(turns, parsed.words || [], duration, silences);
  return {
    duration: round2(duration),
    words,
    rawCount: parsed.words?.length ?? 0,
    expCount,
  };
}

async function main() {
  const result: Record<string, { duration: number; words: WordTiming[] }> = {};
  const args = process.argv.slice(2);
  const filter = new Set(args);

  // Load existing file if filtering subset
  if (filter.size > 0 && fs.existsSync(OUT_FILE)) {
    const existingModule = await import(OUT_FILE);
    if (existingModule.ENGLISH_WORD_TIMINGS) {
      Object.assign(result, existingModule.ENGLISH_WORD_TIMINGS);
    }
  }

  for (const surah of SURAHS_CATALOG) {
    for (const ch of surah.en.chapters) {
      if (filter.size > 0 && !filter.has(ch.id)) continue;
      console.log(`ALIGN ${ch.id}...`);
      const data = await generateTimingForChapter(ch.id, ch.turns);
      console.log(
        `  DONE ${ch.id}: ${data.duration}s | words ${data.rawCount}/${data.expCount} -> saved ${data.words.length}`
      );
      result[ch.id] = { duration: data.duration, words: data.words };
    }
  }

  const fileContent = `// Auto-generated by scripts/generate-en-word-timings.ts
// Contains word-level timestamps aligned to the offline English chapter MP3 files.

export interface TimedWord {
  /** Exact word token from podcastData.ts */
  w: string;
  /** Start time in seconds */
  s: number;
  /** End time in seconds */
  e: number;
  /** Speaker initial: O = Omar, S = Salma */
  sp?: "O" | "S";
}

export interface ChapterWordTiming {
  duration: number;
  words: TimedWord[];
}

export const ENGLISH_WORD_TIMINGS: Record<string, ChapterWordTiming> = ${JSON.stringify(
    result,
    null,
    2
  )};
`;

  fs.writeFileSync(OUT_FILE, fileContent, "utf-8");
  console.log(`WROTE ${OUT_FILE} (${Object.keys(result).length} chapters)`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
