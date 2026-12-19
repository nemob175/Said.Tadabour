import "dotenv/config";
import { execFile } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";
import { GoogleGenAI } from "@google/genai";
import {
  SURAHS_CATALOG,
  type Language,
  type PodcastChapter,
} from "../src/data/podcastData.ts";

const execFileAsync = promisify(execFile);
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const CHAPTERS_DIR = path.resolve(
  __dirname,
  "..",
  "public",
  "audio",
  "chapters"
);
const CLOSING_DIR = path.resolve(
  __dirname,
  "..",
  "public",
  "audio",
  "closing"
);

// Replace transliterated Islamic terms with vocalized Arabic ONLY in the TTS prompt
// so Gemini TTS pronounces them with authentic Arabic phonetics while UI text stays unchanged.
const ISLAMIC_ARABIC_REPLACEMENTS: Array<[RegExp, string]> = [
  [
    /\bAs-salamu alaykum wa rahmatullahi wa barakatuh\b/gi,
    "السَّلَامُ عَلَيْكُمْ وَرَحْمَةُ اللَّهِ وَبَرَكَاتُهُ",
  ],
  [/\bWa alaykum as-salam\b/gi, "وَعَلَيْكُمُ السَّلَامُ"],
  [/\bA'udhu billah\b/gi, "أَعُوذُ بِاللَّهِ"],
  [/\bAthar and Tadabbur\b/gi, "أَثَر وَتَدَبُّر"],
  [/\bSurah An-Nas\b/gi, "سُورَةِ النَّاس"],
  [/\bSurah Taha\b/gi, "سُورَةِ طَهَ"],
  [/\bSurah\b/g, "سُورَة"],
  [/\bthe Quran\b/gi, "الْقُرْآن"],
  [/\bQuran\b/gi, "قُرْآن"],
  [/\bAl-Khannas\b/gi, "الْخَنَّاس"],
  [/\bKhannas\b/gi, "خَنَّاس"],
  [/\bIbn Kathir\b/gi, "ابْنِ كَثِير"],
  [/\bImam Al-Tabari\b/gi, "الْإِمَامُ الطَّبَرِي"],
  [/\bShaykh Al-Sa'di\b/gi, "الشَّيْخُ السَّعْدِي"],
  [/\bImam Al-Qurtubi\b/gi, "الْإِمَامُ الْقُرْطُبِي"],
  [/\bAllah\b/g, "اللَّه"],
  [/\bMusa\b/g, "مُوسَى"],
  [/\bTuwa\b/g, "طُوًى"],
  [/\bjinn\b/gi, "جِنّ"],
  [/\bOmar\b/g, "عُمَر"],
  [/\bSalma\b/g, "سَلْمَى"],
];

function formatTextForTts(text: string, language: Language): string {
  if (language === "ar") {
    return text.trim();
  }
  let out = text.trim();
  for (const [pattern, arabic] of ISLAMIC_ARABIC_REPLACEMENTS) {
    out = out.replace(pattern, arabic);
  }
  return out;
}

function getAudioClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error(
      "GEMINI_API_KEY is missing. Set it in Settings > Secrets and re-run."
    );
  }
  return new GoogleGenAI({
    apiKey,
    apiVersion: "v1beta",
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

async function encodeWavToMp3(tmpWav: string, outMp3: string): Promise<number> {
  try {
    await execFileAsync("ffmpeg", [
      "-y",
      "-i",
      tmpWav,
      "-ac",
      "1",
      "-ar",
      "24000",
      "-b:a",
      "80k",
      outMp3,
    ]);
  } finally {
    if (fs.existsSync(tmpWav)) {
      fs.unlinkSync(tmpWav);
    }
  }
  return fs.statSync(outMp3).size;
}

function parseRetryDelayMs(err: unknown, fallbackMs: number): number {
  const msg = err instanceof Error ? err.message : String(err);
  const secMatch = msg.match(/retry in\s+(\d+(?:\.\d+)?)s/i);
  if (secMatch) {
    return Math.ceil((Number(secMatch[1]) + 2) * 1000);
  }
  return fallbackMs;
}

async function withRetry<T>(label: string, fn: () => Promise<T>): Promise<T> {
  let attempt = 0;
  const maxAttempts = 4;
  while (true) {
    try {
      return await fn();
    } catch (err) {
      attempt += 1;
      const msg = err instanceof Error ? err.message : String(err);
      if (attempt >= maxAttempts || /per day/i.test(msg)) {
        throw err;
      }
      const waitMs = parseRetryDelayMs(err, 22000 * attempt);
      console.warn(
        `Retry ${attempt}/${maxAttempts} for ${label}: waiting ${Math.round(
          waitMs / 1000
        )}s...`
      );
      await new Promise((r) => setTimeout(r, waitMs));
    }
  }
}

async function generateChapterAudio(
  audioAi: GoogleGenAI,
  chapter: PodcastChapter,
  language: Language,
  force: boolean
): Promise<void> {
  const outMp3 = path.resolve(CHAPTERS_DIR, `${chapter.id}.mp3`);
  if (!force && fs.existsSync(outMp3)) {
    console.log(`SKIP (exists): ${chapter.id}.mp3`);
    return;
  }

  const uniqueSpeakers = new Set(
    chapter.turns.map((t) => (t.speaker === "سلمى" ? "Salma" : "Omar"))
  );
  const isMultiSpeaker = uniqueSpeakers.size > 1;
  const langTag = language === "ar" ? "ar-EG" : "en-US";
  const hostNote =
    language === "ar"
      ? "لا تنطق اسم المتحدث قبل الكلام. مقدم بودكاست إسلامي شبابي هادئ وموقر يتحدث باللغة العربية الفصحى الميسرة"
      : "Do NOT speak any speaker name aloud before talking. Calm, respectful youth Islamic podcast host speaking clear American English while pronouncing all Arabic Islamic terms, greetings, Quranic phrases, and names in authentic natural Arabic.";

  const input = chapter.turns.map((t) => {
    const speaker = t.speaker === "سلمى" ? "Salma" : "Omar";
    return {
      type: "text" as const,
      // IMPORTANT: Never prefix `${speaker}: ` to text — keep speaker only in speech_metadata
      text: formatTextForTts(t.text, language),
      annotations: [
        {
          type: "speech_metadata" as const,
          ...(isMultiSpeaker ? { speaker } : {}),
          style: `${t.delivery}. ${hostNote}`,
        },
      ],
    };
  });

  console.log(
    `GEN chapter ${chapter.id} (${language}, ${isMultiSpeaker ? "dual" : "single"} speaker)...`
  );

  const singleVoice =
    chapter.turns[0]?.speaker === "سلمى" ? "Kore" : "Charon";

  const audioData = await withRetry(chapter.id, async () => {
    const interaction = await audioAi.interactions.create({
      model: "gemini-3.8-flash-tts",
      input,
      response_format: { type: "audio" },
      generation_config: {
        speech_config: isMultiSpeaker
          ? {
              speakers: [
                { speaker: "Omar", voice: "Charon" },
                { speaker: "Salma", voice: "Kore" },
              ],
            }
          : [{ language: langTag, voice: singleVoice }],
      },
      store: false,
    });
    const data = interaction.output_audio?.data;
    if (!data) {
      throw new Error(`No audio returned for ${chapter.id}`);
    }
    return data;
  });

  const tmpWav = path.resolve(CHAPTERS_DIR, `.tmp-${chapter.id}.wav`);
  fs.writeFileSync(tmpWav, Buffer.from(audioData, "base64"));
  const bytes = await encodeWavToMp3(tmpWav, outMp3);
  console.log(`SAVED chapter ${chapter.id}.mp3 (${bytes} bytes)`);
}

async function generateChapterAudioLite(
  audioAi: GoogleGenAI,
  chapter: PodcastChapter,
  language: Language,
  force: boolean
): Promise<void> {
  const outMp3 = path.resolve(CHAPTERS_DIR, `${chapter.id}.mp3`);
  if (!force && fs.existsSync(outMp3)) {
    console.log(`SKIP (exists): ${chapter.id}.mp3`);
    return;
  }

  const langTag = language === "ar" ? "ar-EG" : "en-US";
  const hostNote =
    language === "ar"
      ? "لا تنطق اسم المتحدث قبل الكلام. مقدم بودكاست إسلامي شبابي هادئ وموقر يتحدث باللغة العربية الفصحى الميسرة"
      : "Do NOT speak any speaker name aloud before talking. Calm, respectful youth Islamic podcast host speaking clear American English while pronouncing all Arabic Islamic terms, greetings, Quranic phrases, and names in authentic natural Arabic.";

  const tmpFiles: string[] = [];
  console.log(
    `GEN chapter ${chapter.id} (lite per-turn, ${chapter.turns.length} turn(s))...`
  );

  try {
    for (let i = 0; i < chapter.turns.length; i++) {
      const t = chapter.turns[i];
      const voice = t.speaker === "سلمى" ? "Kore" : "Charon";
      const audioData = await withRetry(`${chapter.id}-t${i + 1}`, async () => {
        const interaction = await audioAi.interactions.create({
          model: "gemini-3.8-flash-lite-tts",
          input: [
            {
              type: "text",
              text: formatTextForTts(t.text, language),
              annotations: [
                {
                  type: "speech_metadata",
                  style: `${t.delivery}. ${hostNote}`,
                },
              ],
            },
          ],
          response_format: { type: "audio" },
          generation_config: {
            speech_config: [{ language: langTag, voice }],
          },
          store: false,
        });
        const data = interaction.output_audio?.data;
        if (!data) {
          throw new Error(`No audio returned for ${chapter.id} turn ${i + 1}`);
        }
        return data;
      });
      const tmpWav = path.resolve(CHAPTERS_DIR, `.tmp-${chapter.id}-${i}.wav`);
      fs.writeFileSync(tmpWav, Buffer.from(audioData, "base64"));
      tmpFiles.push(tmpWav);
    }

    if (tmpFiles.length === 1) {
      const bytes = await encodeWavToMp3(tmpFiles[0], outMp3);
      console.log(`SAVED chapter ${chapter.id}.mp3 (${bytes} bytes)`);
    } else {
      const inputs: string[] = [];
      const filterParts: string[] = [];
      let streamCount = 0;
      for (let i = 0; i < tmpFiles.length; i++) {
        inputs.push("-i", tmpFiles[i]);
        filterParts.push(`[${streamCount}:a]`);
        streamCount++;
        if (i < tmpFiles.length - 1) {
          inputs.push(
            "-f",
            "lavfi",
            "-t",
            "0.35",
            "-i",
            "anullsrc=r=24000:cl=mono"
          );
          filterParts.push(`[${streamCount}:a]`);
          streamCount++;
        }
      }
      await execFileAsync("ffmpeg", [
        "-y",
        ...inputs,
        "-filter_complex",
        `${filterParts.join("")}concat=n=${streamCount}:v=0:a=1[out]`,
        "-map",
        "[out]",
        "-ac",
        "1",
        "-ar",
        "24000",
        "-b:a",
        "80k",
        outMp3,
      ]);
      const bytes = fs.statSync(outMp3).size;
      console.log(`SAVED chapter ${chapter.id}.mp3 (${bytes} bytes)`);
    }
  } finally {
    for (const f of tmpFiles) {
      if (fs.existsSync(f)) fs.unlinkSync(f);
    }
  }
}

async function generateClosingAudio(
  audioAi: GoogleGenAI,
  surahId: string,
  language: Language,
  text: string,
  force: boolean
): Promise<void> {
  const name = `${surahId}-${language}`;
  const outMp3 = path.resolve(CLOSING_DIR, `${name}.mp3`);
  if (!force && fs.existsSync(outMp3)) {
    console.log(`SKIP (exists): closing/${name}.mp3`);
    return;
  }

  const langTag = language === "ar" ? "ar-EG" : "en-US";
  const style =
    language === "ar"
      ? "لا تنطق اسم المتحدث قبل الكلام. لطيفة ومشجعة وهادئة، مقدمة بودكاست إسلامي شبابي تتحدث باللغة العربية الفصحى الميسرة"
      : "Do NOT speak any speaker name aloud. Calm, warm youth Islamic podcast host speaking clear American English with authentic Arabic pronunciation for all Islamic terms and phrases.";

  console.log(`GEN closing ${name}...`);

  const audioData = await withRetry(`closing/${name}`, async () => {
    const interaction = await audioAi.interactions.create({
      model: "gemini-3.8-flash-tts",
      input: [
        {
          type: "text",
          text: formatTextForTts(text, language),
          annotations: [
            {
              type: "speech_metadata",
              style,
            },
          ],
        },
      ],
      response_format: { type: "audio" },
      generation_config: {
        speech_config: [{ language: langTag, voice: "Kore" }],
      },
      store: false,
    });
    const data = interaction.output_audio?.data;
    if (!data) {
      throw new Error(`No audio returned for closing/${name}`);
    }
    return data;
  });

  const tmpWav = path.resolve(CLOSING_DIR, `.tmp-${name}.wav`);
  fs.writeFileSync(tmpWav, Buffer.from(audioData, "base64"));
  const bytes = await encodeWavToMp3(tmpWav, outMp3);
  console.log(`SAVED closing/${name}.mp3 (${bytes} bytes)`);
}

async function main() {
  fs.mkdirSync(CHAPTERS_DIR, { recursive: true });
  fs.mkdirSync(CLOSING_DIR, { recursive: true });

  const args = process.argv.slice(2);
  const useLite = args.includes("--lite");
  const force = args.includes("--force");
  const filterSet = new Set(args.filter((a) => !a.startsWith("--")));
  const audioAi = getAudioClient();

  for (const surah of SURAHS_CATALOG) {
    for (const lang of ["ar", "en"] as const) {
      for (const chapter of surah[lang].chapters) {
        if (filterSet.size > 0 && !filterSet.has(chapter.id)) continue;
        if (useLite) {
          await generateChapterAudioLite(audioAi, chapter, lang, force);
        } else {
          await generateChapterAudio(audioAi, chapter, lang, force);
        }
      }

      const closingKey = `closing:${surah.id}-${lang}`;
      if (filterSet.size === 0 || filterSet.has(closingKey)) {
        const closingText = `${surah[lang].closingQuestionTitle} ${surah[lang].closingQuestionPrompt}`;
        await generateClosingAudio(audioAi, surah.id, lang, closingText, force);
      }
    }
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
