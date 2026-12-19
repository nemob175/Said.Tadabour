import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  Play,
  Pause,
  Square,
  Download,
  Loader2,
  AlertCircle,
  Video,
  Film,
  MessageSquare,
  BookOpen,
  X,
} from "lucide-react";
import {
  STUDIO_MEDIA,
  UI_COPY,
  getChapterStaticMp3Url,
  type Language,
  type LocalizedSurahData,
  type PodcastChapter,
} from "../data/podcastData";
import { useOnlineStatus } from "../hooks/useOnlineStatus";
import { isValidAudioUrlAvailable } from "../utils/audioResolver";
import { trackItemClick } from "../services/firestoreService";
import { LiveTranscriptBar } from "./LiveTranscriptBar";

interface ListenWatchViewProps {
  language: Language;
  surahId: string;
  surahData: LocalizedSurahData;
  coverImage: string;
  chapters: PodcastChapter[];
  activeChapterId: string;
  onSelectChapter: (chapterId: string) => void;
  playTrigger: number;
  onGoToReflections: () => void;
}

type AspectPreset = "16:9" | "9:16";
type CameraMode = "auto" | "wide";

const SPEED_OPTIONS = [1, 1.15, 0.85] as const;

function formatClock(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return "00:00";
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

function wrapTextLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines: number
): string[] {
  const words = text.split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let current = "";
  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (ctx.measureText(candidate).width <= maxWidth) {
      current = candidate;
    } else {
      if (current) {
        lines.push(current);
        if (lines.length >= maxLines) break;
      }
      current = word;
    }
  }
  if (current && lines.length < maxLines) {
    lines.push(current);
  }
  return lines;
}

function drawCoverImage(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  canvasW: number,
  canvasH: number,
  zoom: number
) {
  if (!img.complete || img.naturalWidth === 0) return;
  const imgRatio = img.naturalWidth / img.naturalHeight;
  const canvasRatio = canvasW / canvasH;
  let drawW = canvasW;
  let drawH = canvasH;
  if (imgRatio > canvasRatio) {
    drawH = canvasH * zoom;
    drawW = drawH * imgRatio;
  } else {
    drawW = canvasW * zoom;
    drawH = drawW / imgRatio;
  }
  ctx.drawImage(img, (canvasW - drawW) / 2, (canvasH - drawH) / 2, drawW, drawH);
}

export const ListenWatchView: React.FC<ListenWatchViewProps> = ({
  language,
  surahId,
  surahData,
  coverImage,
  chapters,
  activeChapterId,
  onSelectChapter,
  playTrigger,
  onGoToReflections,
}) => {
  const copy = UI_COPY[language];
  const isArabic = language === "ar";
  const isOnline = useOnlineStatus();

  const activeChapter = useMemo(
    () => chapters.find((c) => c.id === activeChapterId) ?? chapters[0],
    [chapters, activeChapterId]
  );

  const [coverErr, setCoverErr] = useState(false);

  // Compact embedded audio state
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [verifiedStaticMap, setVerifiedStaticMap] = useState<
    Record<string, boolean>
  >({});
  const [loadedChapterKey, setLoadedChapterKey] = useState<string | null>(null);
  const [loadingChapterId, setLoadingChapterId] = useState<string | null>(null);
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const [audioCurrentTime, setAudioCurrentTime] = useState(0);
  const [audioDuration, setAudioDuration] = useState(0);
  const [playbackRate, setPlaybackRate] = useState<number>(1);
  const [audioError, setAudioError] = useState<string | null>(null);

  // On-demand Video Studio panel
  const [videoStudioOpen, setVideoStudioOpen] = useState(false);
  const [aspect, setAspect] = useState<AspectPreset>("16:9");
  const [cameraMode, setCameraMode] = useState<CameraMode>("auto");
  const [showCaptionsOnVideo, setShowCaptionsOnVideo] = useState(false);
  const [isVideoPreviewing, setIsVideoPreviewing] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [isLoadingVideoAudio, setIsLoadingVideoAudio] = useState(false);
  const [videoTime, setVideoTime] = useState(0);
  const [videoDuration, setVideoDuration] = useState(0);
  const [videoError, setVideoError] = useState<string | null>(null);
  const [recordedVideoUrl, setRecordedVideoUrl] = useState<string | null>(null);
  const [recordedExt, setRecordedExt] = useState<"webm" | "mp4">("webm");

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const videoAudioRef = useRef<HTMLAudioElement | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const destNodeRef = useRef<MediaStreamAudioDestinationNode | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const rafRef = useRef<number | null>(null);
  const studioImgsRef = useRef<{
    wide: HTMLImageElement;
    omar: HTMLImageElement;
    salma: HTMLImageElement;
  } | null>(null);

  useEffect(() => {
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      if (recordedVideoUrl) URL.revokeObjectURL(recordedVideoUrl);
      if (audioCtxRef.current && audioCtxRef.current.state !== "closed") {
        void audioCtxRef.current.close();
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Preload studio photographs for video canvas
  useEffect(() => {
    const wide = new Image();
    wide.crossOrigin = "anonymous";
    wide.src = STUDIO_MEDIA.videoStudio.wide;
    const omar = new Image();
    omar.crossOrigin = "anonymous";
    omar.src = STUDIO_MEDIA.videoStudio.omar;
    const salma = new Image();
    salma.crossOrigin = "anonymous";
    salma.src = STUDIO_MEDIA.videoStudio.salma;
    studioImgsRef.current = { wide, omar, salma };

    const handleLoad = () => {
      if (videoStudioOpen && !isVideoPreviewing && !isRecording) {
        drawVideoFrame(0, 0, true);
      }
    };
    wide.addEventListener("load", handleLoad);
    omar.addEventListener("load", handleLoad);
    salma.addEventListener("load", handleLoad);
    return () => {
      wide.removeEventListener("load", handleLoad);
      omar.removeEventListener("load", handleLoad);
      salma.removeEventListener("load", handleLoad);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (videoStudioOpen && !isVideoPreviewing && !isRecording) {
      drawVideoFrame(0, 0, true);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    videoStudioOpen,
    aspect,
    activeChapterId,
    cameraMode,
    showCaptionsOnVideo,
    language,
  ]);

  const turnBoundaries = useMemo(() => {
    const totalChars = activeChapter.turns.reduce(
      (s, t) => s + t.text.length,
      0
    );
    let cursor = 0;
    return activeChapter.turns.map((turn) => {
      const startRatio = totalChars > 0 ? cursor / totalChars : 0;
      cursor += turn.text.length;
      const endRatio = totalChars > 0 ? cursor / totalChars : 1;
      return { turn, startRatio, endRatio };
    });
  }, [activeChapter]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    const onTime = () => setAudioCurrentTime(audio.currentTime);
    const onMeta = () => setAudioDuration(audio.duration || 0);
    const onPlay = () => setIsPlayingAudio(true);
    const onPause = () => setIsPlayingAudio(false);
    const onEnd = () => setIsPlayingAudio(false);
    audio.addEventListener("timeupdate", onTime);
    audio.addEventListener("loadedmetadata", onMeta);
    audio.addEventListener("play", onPlay);
    audio.addEventListener("pause", onPause);
    audio.addEventListener("ended", onEnd);
    return () => {
      audio.removeEventListener("timeupdate", onTime);
      audio.removeEventListener("loadedmetadata", onMeta);
      audio.removeEventListener("play", onPlay);
      audio.removeEventListener("pause", onPause);
      audio.removeEventListener("ended", onEnd);
    };
  }, []);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.playbackRate = playbackRate;
    }
  }, [playbackRate]);

  useEffect(() => {
    setAudioError(null);
    setVideoError(null);
    setIsPlayingAudio(false);
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
    stopVideoSession();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [language]);

  useEffect(() => {
    if (playTrigger > 0) {
      setVideoStudioOpen(false);
      void handlePlayPauseChapter(activeChapter);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [playTrigger]);

  useEffect(() => {
    let cancelled = false;
    async function verifyStaticFiles() {
      const entries = await Promise.all(
        chapters.map(async (ch) => {
          const staticUrl = getChapterStaticMp3Url(ch.id);
          if (!staticUrl) return [ch.id, false] as const;
          const ok = await isValidAudioUrlAvailable(staticUrl);
          return [ch.id, ok] as const;
        })
      );
      if (!cancelled) {
        setVerifiedStaticMap((prev) => {
          const next = { ...prev };
          for (const [id, ok] of entries) next[id] = ok;
          return next;
        });
      }
    }
    void verifyStaticFiles();
    return () => {
      cancelled = true;
    };
  }, [chapters]);

  function getChapterAudioHref(chapter: PodcastChapter): string | null {
    const staticUrl = getChapterStaticMp3Url(chapter.id);
    if (staticUrl && verifiedStaticMap[chapter.id]) return staticUrl;
    return null;
  }

  async function resolveChapterMp3Url(chapter: PodcastChapter): Promise<string> {
    const staticUrl = getChapterStaticMp3Url(chapter.id);
    if (staticUrl) {
      const ok = await isValidAudioUrlAvailable(staticUrl);
      if (ok) {
        setVerifiedStaticMap((prev) => ({ ...prev, [chapter.id]: true }));
        return staticUrl;
      }
    }

    throw new Error(
      isArabic
        ? isOnline
          ? "ملف الصوت لهذا المحور غير متوفر حالياً ضمن النسخة المحلية، وقد تم إيقاف التوليد التلقائي بالذكاء الاصطناعي لحماية الحصة."
          : "هذا المحور غير محفوظ محلياً بعد."
        : isOnline
        ? "This chapter audio file is not yet included in the offline bundle. Live AI audio generation is disabled."
        : "This chapter MP3 is not saved offline yet."
    );
  }

  async function handleDownloadChapterMp3(chapter: PodcastChapter) {
    setAudioError(null);
    setLoadingChapterId(chapter.id);
    try {
      const url = await resolveChapterMp3Url(chapter);
      const a = document.createElement("a");
      a.href = url;
      a.download = `athar-${chapter.id}-${language}.mp3`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    } catch (err) {
      setAudioError(
        err instanceof Error
          ? err.message
          : isArabic
          ? "تعذر تنزيل ملف MP3."
          : "Could not download MP3."
      );
    } finally {
      setLoadingChapterId(null);
    }
  }

  async function handlePlayPauseChapter(chapter: PodcastChapter) {
    stopVideoSession();
    onSelectChapter(chapter.id);
    setAudioError(null);

    const audio = audioRef.current;
    if (!audio) return;

    const targetKey = `${language}:${chapter.id}`;
    if (loadedChapterKey === targetKey && audio.src && !audio.error) {
      try {
        if (isPlayingAudio) {
          audio.pause();
          setIsPlayingAudio(false);
        } else {
          await audio.play();
          setIsPlayingAudio(true);
        }
        return;
      } catch {
        // Fall through to re-resolve source cleanly
      }
    }

    setLoadingChapterId(chapter.id);
    try {
      const url = await resolveChapterMp3Url(chapter);
      audio.src = url;
      audio.playbackRate = playbackRate;
      setAudioCurrentTime(0);
      setAudioDuration(0);
      setLoadedChapterKey(targetKey);
      await audio.play();
      setIsPlayingAudio(true);
      void trackItemClick({
        itemId: chapter.id,
        category: "chapter",
        surahId,
        label: `${chapter.indexLabel}: ${chapter.title}`,
      });
    } catch (err) {
      audio.removeAttribute("src");
      setLoadedChapterKey(null);
      setAudioError(
        err instanceof Error
          ? err.message
          : isArabic
          ? "حدث خطأ أثناء تشغيل المقطع الصوتي."
          : "Error playing audio."
      );
      setIsPlayingAudio(false);
    } finally {
      setLoadingChapterId(null);
    }
  }

  function handleCycleSpeed() {
    const idx = SPEED_OPTIONS.indexOf(
      playbackRate as (typeof SPEED_OPTIONS)[number]
    );
    const next = SPEED_OPTIONS[(idx + 1) % SPEED_OPTIONS.length];
    setPlaybackRate(next);
  }

  function handleWatchChapter(chapter: PodcastChapter) {
    if (audioRef.current) {
      audioRef.current.pause();
      setIsPlayingAudio(false);
    }
    onSelectChapter(chapter.id);
    setVideoStudioOpen(true);
    void trackItemClick({
      itemId: `watch_${chapter.id}`,
      category: "action",
      surahId,
      label: `${copy.watchBtn}: ${chapter.title}`,
    });
  }

  function drawVideoFrame(elapsed: number, duration: number, isIdle = false) {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const width = aspect === "16:9" ? 1280 : 720;
    const height = aspect === "16:9" ? 720 : 1280;
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
    }

    ctx.fillStyle = "#111614";
    ctx.fillRect(0, 0, width, height);

    const progress =
      duration > 0 ? Math.min(1, Math.max(0, elapsed / duration)) : 0;
    const activeTurnEntry =
      turnBoundaries.find(
        (b) => progress >= b.startRatio && progress <= b.endRatio
      ) ?? turnBoundaries[0];

    const activeSpeaker = activeTurnEntry?.turn.speaker ?? "عمر";
    const imgs = studioImgsRef.current;

    let targetImg = imgs?.wide;
    let cameraLabel = isArabic
      ? "عمر وسلمى · استوديو البودكاست"
      : "Omar & Salma · Podcast Studio";

    if (!isIdle && cameraMode === "auto" && imgs) {
      if (elapsed < 1.8 || (duration > 0 && duration - elapsed < 1.8)) {
        targetImg = imgs.wide;
      } else if (activeSpeaker === "عمر") {
        targetImg = imgs.omar;
        cameraLabel = isArabic ? "عمر يتحدث" : "Omar";
      } else {
        targetImg = imgs.salma;
        cameraLabel = isArabic ? "سلمى تتحدث" : "Salma";
      }
    }

    const zoom = isIdle
      ? 1.02
      : 1.02 + Math.sin(elapsed * 0.35) * 0.025 + progress * 0.03;
    if (targetImg) {
      drawCoverImage(ctx, targetImg, width, height, zoom);
    }

    const topGrad = ctx.createLinearGradient(0, 0, 0, height * 0.22);
    topGrad.addColorStop(0, "rgba(10, 14, 12, 0.72)");
    topGrad.addColorStop(1, "rgba(10, 14, 12, 0)");
    ctx.fillStyle = topGrad;
    ctx.fillRect(0, 0, width, height * 0.22);

    const bottomH = showCaptionsOnVideo
      ? aspect === "16:9"
        ? height * 0.38
        : height * 0.34
      : height * 0.24;
    const bottomGrad = ctx.createLinearGradient(0, height - bottomH, 0, height);
    bottomGrad.addColorStop(0, "rgba(10, 14, 12, 0)");
    bottomGrad.addColorStop(0.4, "rgba(10, 14, 12, 0.65)");
    bottomGrad.addColorStop(1, "rgba(10, 14, 12, 0.92)");
    ctx.fillStyle = bottomGrad;
    ctx.fillRect(0, height - bottomH, width, bottomH);

    const padX = aspect === "16:9" ? 48 : 36;
    const padTop = aspect === "16:9" ? 36 : 48;

    ctx.save();
    ctx.direction = isArabic ? "rtl" : "ltr";
    ctx.textAlign = isArabic ? "right" : "left";
    const anchorX = isArabic ? width - padX : padX;

    ctx.fillStyle = "rgba(212, 175, 106, 0.95)";
    ctx.font = `600 ${aspect === "16:9" ? 20 : 18}px "IBM Plex Sans Arabic", sans-serif`;
    ctx.fillText(`${copy.brand} · ${surahData.name}`, anchorX, padTop + 14);

    ctx.fillStyle = "rgba(255, 255, 255, 0.94)";
    ctx.font = `700 ${aspect === "16:9" ? 25 : 22}px "Amiri", serif`;
    ctx.fillText(
      `${activeChapter.indexLabel}: ${activeChapter.title}`,
      anchorX,
      padTop + 48
    );

    const analyser = analyserRef.current;
    const barCount = 24;
    const freqData = analyser
      ? new Uint8Array(analyser.frequencyBinCount)
      : null;
    if (analyser && freqData && !isIdle) {
      analyser.getByteFrequencyData(freqData);
    }

    const waveBaseY = height - (aspect === "16:9" ? 40 : 48);
    const waveStartX = isArabic ? padX : width - padX - barCount * 9;
    for (let i = 0; i < barCount; i++) {
      const level =
        freqData && !isIdle
          ? freqData[Math.min(freqData.length - 1, i * 2 + 2)] / 255
          : 0.14;
      const barH = 6 + level * (aspect === "16:9" ? 42 : 34);
      ctx.fillStyle =
        activeSpeaker === "عمر"
          ? "rgba(134, 239, 172, 0.88)"
          : "rgba(226, 192, 125, 0.92)";
      ctx.fillRect(waveStartX + i * 9, waveBaseY - barH, 4.5, barH);
    }

    const speakerColor = activeSpeaker === "عمر" ? "#86EFAC" : "#E2C07D";
    ctx.fillStyle = speakerColor;
    ctx.font = `700 ${aspect === "16:9" ? 22 : 20}px "IBM Plex Sans Arabic", sans-serif`;
    const speakerY = showCaptionsOnVideo
      ? height - (aspect === "16:9" ? 152 : 192)
      : height - (aspect === "16:9" ? 56 : 64);
    ctx.fillText(
      isIdle
        ? `${activeChapter.indexLabel} · ${activeChapter.versesRange}`
        : cameraLabel,
      anchorX,
      speakerY
    );

    if (showCaptionsOnVideo && !isIdle) {
      const cleanCaption = (activeTurnEntry?.turn.text ?? "").replace(
        /\{|\}/g,
        ""
      );
      ctx.fillStyle = "#FAF9F6";
      const subFontSize = aspect === "16:9" ? 26 : 23;
      ctx.font = `500 ${subFontSize}px "IBM Plex Sans Arabic", sans-serif`;
      const turnSpan = Math.max(
        0.01,
        (activeTurnEntry?.endRatio ?? 1) - (activeTurnEntry?.startRatio ?? 0)
      );
      const localProgress = Math.min(
        1,
        Math.max(0, (progress - (activeTurnEntry?.startRatio ?? 0)) / turnSpan)
      );
      const maxSubWidth = width - padX * 2 - (aspect === "16:9" ? 240 : 40);
      const allLines = wrapTextLines(ctx, cleanCaption, maxSubWidth, 14);
      const chunkIndex =
        allLines.length > 2
          ? Math.min(
              Math.floor(localProgress * Math.ceil(allLines.length / 2)),
              Math.ceil(allLines.length / 2) - 1
            )
          : 0;
      const visibleLines = allLines.slice(chunkIndex * 2, chunkIndex * 2 + 2);
      visibleLines.forEach((line, idx) => {
        ctx.fillText(line, anchorX, speakerY + 38 + idx * (subFontSize * 1.45));
      });
    }

    if (duration > 0) {
      ctx.fillStyle = "rgba(255, 255, 255, 0.16)";
      ctx.fillRect(0, height - 5, width, 5);
      ctx.fillStyle = "#22C55E";
      const barX = isArabic ? width - width * progress : 0;
      ctx.fillRect(barX, height - 5, width * progress, 5);
    }

    ctx.restore();
  }

  function ensureAudioPipeline(audio: HTMLAudioElement) {
    if (!audioCtxRef.current) {
      const ctx = new AudioContext();
      const source = ctx.createMediaElementSource(audio);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 128;
      const dest = ctx.createMediaStreamDestination();
      source.connect(analyser);
      analyser.connect(ctx.destination);
      source.connect(dest);
      audioCtxRef.current = ctx;
      analyserRef.current = analyser;
      destNodeRef.current = dest;
    }
    if (audioCtxRef.current.state === "suspended") {
      void audioCtxRef.current.resume();
    }
  }

  function stopVideoSession() {
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (videoAudioRef.current) {
      videoAudioRef.current.pause();
      videoAudioRef.current.currentTime = 0;
    }
    if (
      mediaRecorderRef.current &&
      mediaRecorderRef.current.state !== "inactive"
    ) {
      mediaRecorderRef.current.stop();
    }
    setIsVideoPreviewing(false);
    setIsRecording(false);
    setVideoTime(0);
  }

  async function startVideoSession(recordToFile: boolean) {
    if (isVideoPreviewing || isRecording) {
      stopVideoSession();
      return;
    }
    if (audioRef.current) {
      audioRef.current.pause();
      setIsPlayingAudio(false);
    }

    setVideoError(null);
    setIsLoadingVideoAudio(true);

    try {
      const audioUrl = await resolveChapterMp3Url(activeChapter);
      const audio = videoAudioRef.current;
      const canvas = canvasRef.current;
      if (!audio || !canvas) throw new Error("Canvas unavailable.");

      audio.src = audioUrl;
      await new Promise<void>((resolve, reject) => {
        audio.onloadedmetadata = () => resolve();
        audio.onerror = () => reject(new Error("Audio load failed."));
      });

      setVideoDuration(audio.duration || 0);
      ensureAudioPipeline(audio);

      if (recordToFile) {
        if (typeof MediaRecorder === "undefined") {
          throw new Error(
            isArabic
              ? "المتصفح الحالي لا يدعم تصدير الفيديو."
              : "Browser does not support video recording."
          );
        }
        drawVideoFrame(0, audio.duration, false);
        const videoStream = canvas.captureStream(30);
        const audioTracks = destNodeRef.current?.stream.getAudioTracks() ?? [];
        const combined = new MediaStream([
          ...videoStream.getVideoTracks(),
          ...audioTracks,
        ]);

        const mimeCandidates = [
          "video/webm;codecs=vp9,opus",
          "video/webm;codecs=vp8,opus",
          "video/webm",
          "video/mp4",
        ];
        const chosenMime =
          mimeCandidates.find((m) => MediaRecorder.isTypeSupported(m)) ?? "";

        const chunks: BlobPart[] = [];
        const recorder = chosenMime
          ? new MediaRecorder(combined, {
              mimeType: chosenMime,
              videoBitsPerSecond: 4_000_000,
            })
          : new MediaRecorder(combined);

        recorder.ondataavailable = (ev) => {
          if (ev.data && ev.data.size > 0) chunks.push(ev.data);
        };
        recorder.onstop = () => {
          const finalType = chosenMime || "video/webm";
          const ext = finalType.includes("mp4") ? "mp4" : "webm";
          const blob = new Blob(chunks, { type: finalType });
          if (recordedVideoUrl) URL.revokeObjectURL(recordedVideoUrl);
          setRecordedVideoUrl(URL.createObjectURL(blob));
          setRecordedExt(ext);
          setIsRecording(false);
          setIsVideoPreviewing(false);
        };

        mediaRecorderRef.current = recorder;
        recorder.start(250);
        setIsRecording(true);
      } else {
        setIsVideoPreviewing(true);
      }

      await audio.play();

      const loop = () => {
        if (!videoAudioRef.current) return;
        const t = videoAudioRef.current.currentTime;
        const d = videoAudioRef.current.duration || 0;
        setVideoTime(t);
        drawVideoFrame(t, d, false);
        if (!videoAudioRef.current.paused && !videoAudioRef.current.ended) {
          rafRef.current = requestAnimationFrame(loop);
        }
      };
      rafRef.current = requestAnimationFrame(loop);

      audio.onended = () => {
        if (rafRef.current) cancelAnimationFrame(rafRef.current);
        setIsVideoPreviewing(false);
        if (
          mediaRecorderRef.current &&
          mediaRecorderRef.current.state !== "inactive"
        ) {
          mediaRecorderRef.current.stop();
        }
      };
    } catch (err) {
      setVideoError(
        err instanceof Error
          ? err.message
          : isArabic
          ? "حدث خطأ أثناء تشغيل الفيديو."
          : "Error starting video."
      );
      setIsVideoPreviewing(false);
      setIsRecording(false);
    } finally {
      setIsLoadingVideoAudio(false);
    }
  }

  return (
    <div className="mx-auto max-w-5xl px-4 sm:px-6 py-8 space-y-6">
      <audio ref={audioRef} className="hidden" />
      <audio ref={videoAudioRef} className="hidden" />

      {/* Compact Episode Header */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-stretch rounded-xl border border-[#E5E1D8] dark:border-[#242D28] bg-[#F5F3EE] dark:bg-[#141B18] p-5">
        <div className="md:col-span-8 flex flex-col justify-between gap-3">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs text-[#926C2C] dark:text-[#D4AF6A] font-medium">
              <span>{surahData.name}</span>
              <span aria-hidden="true">·</span>
              <span>{surahData.episodeLabel}</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">{surahData.durationLabel}</span>
            </div>
            <h1 className="mt-1.5 font-serif text-2xl sm:text-3xl font-bold text-[#18181B] dark:text-[#F4F1EA] text-balance">
              {surahData.title}
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-[#52525B] dark:text-[#B8B4AA]">
              {surahData.subtitle}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs text-[#6B675E] dark:text-[#9CA3AF]">
            <span>{isArabic ? "عمر وسلمى" : "Omar & Salma"}</span>
            <span aria-hidden="true">·</span>
            <span>
              {isArabic
                ? "صوتيات MP3 مدمجة تعمل بدون إنترنت"
                : "Offline MP3 Chapters · Easy American English"}
            </span>
          </div>
        </div>

        <div className="md:col-span-4 relative overflow-hidden rounded-lg border border-[#E5E1D8] dark:border-[#242D28] bg-[#EAE6DC] dark:bg-[#101613] min-h-[140px]">
          {!coverErr ? (
            <img
              src={coverImage}
              alt={surahData.name}
              referrerPolicy="no-referrer"
              onError={() => setCoverErr(true)}
              className="h-full w-full object-cover md:absolute md:inset-0"
            />
          ) : (
            <div className="flex h-full min-h-[140px] items-center justify-center p-4">
              <BookOpen className="h-8 w-8 text-[#14532D] dark:text-[#86EFAC]" />
            </div>
          )}
        </div>
      </div>

      {/* Optional On-Demand Video Studio Drawer */}
      {videoStudioOpen && (
        <section
          aria-label={copy.videoMode}
          className="rounded-xl border border-[#14532D]/35 dark:border-[#86EFAC]/30 bg-[#F5F3EE] dark:bg-[#141B18] p-5 space-y-4"
        >
          <div className="flex items-center justify-between gap-3 border-b border-[#E5E1D8] dark:border-[#242D28] pb-3">
            <div>
              <p className="text-xs font-medium text-[#926C2C] dark:text-[#D4AF6A]">
                {activeChapter.indexLabel} · {activeChapter.versesRange}
              </p>
              <h3 className="font-serif text-lg font-bold text-[#18181B] dark:text-[#F4F1EA]">
                {activeChapter.title}
              </h3>
            </div>
            <button
              type="button"
              onClick={() => {
                stopVideoSession();
                setVideoStudioOpen(false);
              }}
              aria-label={isArabic ? "إغلاق الفيديو" : "Close video"}
              className="inline-flex items-center gap-1 rounded-lg border border-[#D8D3C8] dark:border-[#2C3630] bg-white dark:bg-[#0E1311] px-2.5 py-1.5 text-xs font-medium text-[#52525B] dark:text-[#B8B4AA]"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{isArabic ? "إغلاق" : "Close"}</span>
            </button>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              {(["16:9", "9:16"] as const).map((ratio) => (
                <button
                  key={ratio}
                  type="button"
                  disabled={isVideoPreviewing || isRecording}
                  onClick={() => setAspect(ratio)}
                  className={`rounded-md border px-2.5 py-1 text-xs font-medium tabular-nums ${
                    aspect === ratio
                      ? "border-[#14532D] bg-[#14532D] text-white"
                      : "border-[#D8D3C8] dark:border-[#2C3630] bg-white dark:bg-[#0E1311] text-[#52525B] dark:text-[#B8B4AA]"
                  }`}
                >
                  {ratio}
                </button>
              ))}

              <button
                type="button"
                disabled={isVideoPreviewing || isRecording}
                onClick={() =>
                  setCameraMode((m) => (m === "auto" ? "wide" : "auto"))
                }
                className="rounded-md border border-[#D8D3C8] dark:border-[#2C3630] bg-white dark:bg-[#0E1311] px-2.5 py-1 text-xs font-medium text-[#52525B] dark:text-[#B8B4AA]"
              >
                {cameraMode === "auto"
                  ? isArabic
                    ? "كاميرا: تلقائي"
                    : "Cam: Auto"
                  : isArabic
                  ? "كاميرا: مشترك"
                  : "Cam: Wide"}
              </button>

              <button
                type="button"
                onClick={() => setShowCaptionsOnVideo((s) => !s)}
                className={`rounded-md border px-2.5 py-1 text-xs font-medium ${
                  showCaptionsOnVideo
                    ? "border-[#14532D] bg-[#14532D] text-white"
                    : "border-[#D8D3C8] dark:border-[#2C3630] bg-white dark:bg-[#0E1311] text-[#52525B] dark:text-[#B8B4AA]"
                }`}
              >
                {isArabic
                  ? showCaptionsOnVideo
                    ? "الترجمة: مفعّلة"
                    : "الترجمة: مخفية"
                  : showCaptionsOnVideo
                  ? "Captions: On"
                  : "Captions: Off"}
              </button>
            </div>

            <span className="inline-flex items-center gap-1.5 text-xs text-[#6B675E] dark:text-[#9CA3AF] tabular-nums">
              <Film className="h-3.5 w-3.5" aria-hidden="true" />
              {formatClock(videoTime)} / {formatClock(videoDuration)}
            </span>
          </div>

          <div className="flex justify-center overflow-hidden rounded-xl bg-black border border-[#242D28]">
            <canvas
              ref={canvasRef}
              className={
                aspect === "16:9"
                  ? "w-full max-w-3xl aspect-video object-contain"
                  : "h-[380px] w-auto aspect-[9/16] object-contain"
              }
            />
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              disabled={isLoadingVideoAudio || isRecording}
              onClick={() => void startVideoSession(false)}
              className="inline-flex items-center gap-2 rounded-lg border border-[#14532D] dark:border-[#4ADE80]/50 px-4 py-2 text-xs sm:text-sm font-semibold text-[#14532D] dark:text-[#86EFAC] hover:bg-[#14532D]/10 disabled:opacity-50"
            >
              {isLoadingVideoAudio && !isRecording ? (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              ) : isVideoPreviewing ? (
                <Square className="h-4 w-4 fill-current" aria-hidden="true" />
              ) : (
                <Play className="h-4 w-4 fill-current" aria-hidden="true" />
              )}
              <span>
                {isVideoPreviewing
                  ? isArabic
                    ? "إيقاف المعاينة"
                    : "Stop Preview"
                  : isArabic
                  ? "تشغيل الفيديو"
                  : "Play Video"}
              </span>
            </button>

            <button
              type="button"
              disabled={isLoadingVideoAudio || isVideoPreviewing}
              onClick={() => void startVideoSession(true)}
              className="inline-flex items-center gap-2 rounded-lg bg-[#14532D] dark:bg-[#1E6B3B] px-4 py-2 text-xs sm:text-sm font-semibold text-white hover:bg-[#0F3F22] disabled:opacity-50"
            >
              {isLoadingVideoAudio && isRecording ? (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              ) : isRecording ? (
                <Square className="h-4 w-4 fill-current" aria-hidden="true" />
              ) : (
                <Video className="h-4 w-4" aria-hidden="true" />
              )}
              <span>
                {isRecording
                  ? isArabic
                    ? "إنهاء وحفظ الفيديو"
                    : "Finish & Save"
                  : isArabic
                  ? "تصدير ملف فيديو"
                  : "Export Video"}
              </span>
            </button>

            {recordedVideoUrl && (
              <a
                href={recordedVideoUrl}
                download={`athar-video-${activeChapter.id}-${language}.${recordedExt}`}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#D8D3C8] dark:border-[#2C3630] bg-white dark:bg-[#0E1311] px-3 py-2 text-xs font-medium text-[#18181B] dark:text-[#EAE6DD]"
              >
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                <span>
                  {isArabic ? "تنزيل الفيديو" : "Download"} (.{recordedExt})
                </span>
              </a>
            )}
          </div>

          {videoError && (
            <div
              role="alert"
              className="flex items-center gap-2 rounded-lg border border-[#DC2626]/30 bg-[#DC2626]/10 px-3 py-2 text-xs text-[#991B1B] dark:text-[#FCA5A5]"
            >
              <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{videoError}</span>
            </div>
          )}
        </section>
      )}

      {/* Simple Embedded Audio Players List — NO written dialogue text */}
      <section className="space-y-3">
        <div className="flex items-center justify-between gap-2 pb-2 border-b border-[#E5E1D8] dark:border-[#242D28]">
          <h2 className="font-serif text-lg sm:text-xl font-bold text-[#18181B] dark:text-[#F4F1EA]">
            {copy.chaptersHeading}
          </h2>
          <span className="text-xs text-[#6B675E] dark:text-[#9CA3AF] tabular-nums shrink-0">
            {chapters.length}
          </span>
        </div>

        {audioError && (
          <div
            role="alert"
            className="flex items-center gap-2 rounded-lg border border-[#DC2626]/30 bg-[#DC2626]/10 px-3 py-2 text-xs text-[#991B1B] dark:text-[#FCA5A5]"
          >
            <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{audioError}</span>
          </div>
        )}

        <div className="space-y-3">
          {chapters.map((chapter) => {
            const chapterKey = `${language}:${chapter.id}`;
            const isLoaded = loadedChapterKey === chapterKey;
            const isThisPlaying = isLoaded && isPlayingAudio;
            const isThisLoading = loadingChapterId === chapter.id;
            const mp3Href = getChapterAudioHref(chapter);
            const currentPos = isLoaded ? audioCurrentTime : 0;
            const totalDur = isLoaded && audioDuration ? audioDuration : 0;

            return (
              <div
                key={chapter.id}
                className={`rounded-xl border p-4 transition-colors ${
                  isLoaded
                    ? "border-[#14532D] dark:border-[#86EFAC]/60 bg-[#EFF5F1]/60 dark:bg-[#16221B]/70"
                    : "border-[#E5E1D8] dark:border-[#242D28] bg-white dark:bg-[#141A17]"
                }`}
              >
                {/* Chapter Info Row */}
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span className="font-semibold text-[#14532D] dark:text-[#86EFAC]">
                        {chapter.indexLabel}
                      </span>
                      <span aria-hidden="true" className="text-[#A1A1AA]">
                        ·
                      </span>
                      <span className="text-[#6B675E] dark:text-[#9CA3AF] tabular-nums">
                        {chapter.versesRange}
                      </span>
                    </div>
                    <h3 className="mt-1 text-base font-bold text-[#18181B] dark:text-[#F4F1EA]">
                      {chapter.title}
                    </h3>
                    <p className="mt-0.5 text-xs leading-relaxed text-[#52525B] dark:text-[#B8B4AA]">
                      {chapter.focusSummary}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleWatchChapter(chapter)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-[#D8D3C8] dark:border-[#2C3630] bg-[#FAFAF8] dark:bg-[#0E1311] px-2.5 py-1.5 text-xs font-medium text-[#18181B] dark:text-[#EAE6DD] hover:bg-[#EAE6DC] dark:hover:bg-[#1B2420] transition-colors whitespace-nowrap"
                    >
                      <Video className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{copy.watchBtn}</span>
                    </button>

                    {chapter.isInteractiveFinale && (
                      <button
                        type="button"
                        onClick={onGoToReflections}
                        className="inline-flex items-center gap-1 rounded-lg px-2 py-1.5 text-xs font-medium text-[#926C2C] dark:text-[#E2C07D] hover:underline whitespace-nowrap"
                      >
                        <MessageSquare className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{copy.tabs.reflections}</span>
                      </button>
                    )}
                  </div>
                </div>

                {/* Simple Compact Embedded Audio Bar */}
                <div className="mt-3 flex flex-wrap sm:flex-nowrap items-center gap-2.5 rounded-lg border border-[#E5E1D8] dark:border-[#242D28] bg-[#FAFAF8] dark:bg-[#0E1311] px-3 py-2">
                  <button
                    type="button"
                    disabled={isThisLoading}
                    onClick={() => void handlePlayPauseChapter(chapter)}
                    aria-label={
                      isThisPlaying
                        ? isArabic
                          ? "إيقاف مؤقت"
                          : "Pause"
                        : isArabic
                        ? "تشغيل"
                        : "Play"
                    }
                    className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#14532D] dark:bg-[#1E6B3B] text-white hover:bg-[#0F3F22] disabled:opacity-60 transition-colors"
                  >
                    {isThisLoading ? (
                      <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                    ) : isThisPlaying ? (
                      <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                    ) : (
                      <Play className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                    )}
                  </button>

                  <span className="text-[11px] text-[#6B675E] dark:text-[#9CA3AF] tabular-nums shrink-0 w-10">
                    {formatClock(currentPos)}
                  </span>

                  <input
                    type="range"
                    min={0}
                    max={totalDur || 100}
                    value={totalDur ? currentPos : 0}
                    disabled={!isLoaded || !totalDur}
                    onChange={(e) => {
                      if (audioRef.current && isLoaded) {
                        const t = Number(e.target.value);
                        audioRef.current.currentTime = t;
                        setAudioCurrentTime(t);
                      }
                    }}
                    aria-label={chapter.title}
                    className="h-1.5 min-w-[100px] flex-1 cursor-pointer accent-[#14532D] disabled:opacity-40"
                  />

                  <span className="text-[11px] text-[#6B675E] dark:text-[#9CA3AF] tabular-nums shrink-0 w-10 text-end">
                    {totalDur ? formatClock(totalDur) : chapter.estimatedDuration}
                  </span>

                  <button
                    type="button"
                    onClick={handleCycleSpeed}
                    title={isArabic ? "تغيير السرعة" : "Playback speed"}
                    className="rounded-md border border-[#D8D3C8] dark:border-[#2C3630] px-2 py-1 text-[11px] font-medium text-[#52525B] dark:text-[#B8B4AA] hover:text-[#18181B] dark:hover:text-white tabular-nums shrink-0"
                  >
                    {playbackRate}x
                  </button>

                  {mp3Href ? (
                    <a
                      href={mp3Href}
                      download={`athar-${chapter.id}-${language}.mp3`}
                      onClick={() => {
                        void trackItemClick({
                          itemId: `download_${chapter.id}`,
                          category: "action",
                          surahId,
                          label: `MP3: ${chapter.title}`,
                        });
                      }}
                      title={isArabic ? "تنزيل MP3" : "Download MP3"}
                      className="inline-flex items-center gap-1 rounded-md border border-[#14532D]/30 dark:border-[#86EFAC]/30 bg-[#EFF5F1] dark:bg-[#16221B] px-2.5 py-1 text-[11px] font-semibold text-[#14532D] dark:text-[#86EFAC] hover:bg-[#14532D] hover:text-white transition-colors shrink-0"
                    >
                      <Download className="h-3 w-3" aria-hidden="true" />
                      <span>MP3</span>
                    </a>
                  ) : (
                    <button
                      type="button"
                      disabled={isThisLoading}
                      onClick={() => void handleDownloadChapterMp3(chapter)}
                      title={isArabic ? "تجهيز وتنزيل MP3" : "Prepare & Download MP3"}
                      className="inline-flex items-center gap-1 rounded-md border border-[#14532D]/30 dark:border-[#86EFAC]/30 bg-[#EFF5F1] dark:bg-[#16221B] px-2.5 py-1 text-[11px] font-semibold text-[#14532D] dark:text-[#86EFAC] hover:bg-[#14532D] hover:text-white disabled:opacity-50 transition-colors shrink-0"
                    >
                      <Download className="h-3 w-3" aria-hidden="true" />
                      <span>MP3</span>
                    </button>
                  )}
                </div>

                {/* Synchronized English Script Box — shown ONLY while English audio is playing */}
                {!isArabic && isThisPlaying && (
                  <LiveTranscriptBar
                    chapter={chapter}
                    audioRef={audioRef}
                    audioDuration={totalDur}
                    isPlaying={isThisPlaying}
                  />
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
