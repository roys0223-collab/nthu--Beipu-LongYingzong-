import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  Maximize2,
  Mic,
  MicOff,
  Pause,
  Play,
  RotateCcw,
} from 'lucide-react';
import {
  HUANG_FAMILY_CUES,
  HUANG_FAMILY_FEMALE_NARRATION_URL,
  HUANG_FAMILY_MALE_NARRATION_URL,
  HUANG_FAMILY_POSTER_URL,
  HUANG_FAMILY_VIDEO_URL,
  HUANG_FAMILY_WEB_VIDEO_URL,
  NarrationCue,
} from '../data/huangFamilyNarration';
import { soundEngine } from '../utils/sound';

type NarratorVoice = 'male' | 'female';

interface Page2VideoProps {
  soundEnabled: boolean;
  onContinue: () => void;
}

function formatTime(sec: number): string {
  const safe = Number.isFinite(sec) && sec > 0 ? Math.floor(sec) : 0;
  const mins = Math.floor(safe / 60);
  const rem = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
}

function findCueAtTime(timeSec: number): NarrationCue | null {
  for (const cue of HUANG_FAMILY_CUES) {
    if (timeSec >= cue.startSec && timeSec <= cue.endSec) {
      return cue;
    }
  }
  return null;
}

function findDisplayCue(timeSec: number): NarrationCue {
  const exact = findCueAtTime(timeSec);
  if (exact) return exact;
  let last = HUANG_FAMILY_CUES[0];
  for (const cue of HUANG_FAMILY_CUES) {
    if (timeSec >= cue.startSec) {
      last = cue;
    } else {
      break;
    }
  }
  return last;
}

export const Page2Video: React.FC<Page2VideoProps> = ({
  soundEnabled,
  onContinue,
}) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const narrationRef = useRef<HTMLAudioElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const subtitleWrapRef = useRef<HTMLDivElement | null>(null);
  const subtitleTextRef = useRef<HTMLSpanElement | null>(null);

  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [hasStarted, setHasStarted] = useState<boolean>(false);
  const [hasEnded, setHasEnded] = useState<boolean>(false);
  const [currentTime, setCurrentTime] = useState<number>(0);
  const [duration, setDuration] = useState<number>(150);
  const [subtitleScale, setSubtitleScale] = useState<number>(1);

  const [narrationOn, setNarrationOn] = useState<boolean>(true);
  const [voice, setVoice] = useState<NarratorVoice>('male');

  const narrationSrc =
    voice === 'male'
      ? HUANG_FAMILY_MALE_NARRATION_URL
      : HUANG_FAMILY_FEMALE_NARRATION_URL;

  // Pause synthesized web BGM while the literary film plays, resume when paused or unmounted
  useEffect(() => {
    soundEngine.suspendBgmForMedia(isPlaying);
  }, [isPlaying]);

  useEffect(() => {
    return () => {
      soundEngine.suspendBgmForMedia(false);
      if (narrationRef.current) {
        narrationRef.current.pause();
      }
    };
  }, []);

  // Keep mute state and background-music ducking tightly synced
  const activeSpeakingCue = findCueAtTime(currentTime);
  const isSpeakingNow = isPlaying && narrationOn && soundEnabled && activeSpeakingCue !== null;

  useEffect(() => {
    const video = videoRef.current;
    const narration = narrationRef.current;
    if (video) {
      video.muted = !soundEnabled;
      video.volume = isSpeakingNow ? 0.28 : 0.78;
    }
    if (narration) {
      narration.muted = !soundEnabled || !narrationOn;
      narration.volume = 1.0;
      narration.playbackRate = 1.0;
    }
  }, [soundEnabled, narrationOn, isSpeakingNow]);

  // Continuous drift-correction lock while playing so narration stays frame-locked to subtitles
  useEffect(() => {
    if (!isPlaying) return;
    const timer = window.setInterval(() => {
      const video = videoRef.current;
      const narration = narrationRef.current;
      if (!video || !narration) return;
      const t = video.currentTime;
      setCurrentTime(t);
      if (narration.readyState >= 1) {
        const drift = Math.abs(narration.currentTime - t);
        if (drift > 0.16) {
          narration.currentTime = t;
        }
        if (narration.paused && !video.paused && !video.ended) {
          void narration.play().catch(() => {});
        }
      }
    }, 150);
    return () => {
      window.clearInterval(timer);
    };
  }, [isPlaying]);

  const syncPlayNarration = (targetTime: number) => {
    const narration = narrationRef.current;
    if (!narration) return;
    narration.muted = !soundEnabled || !narrationOn;
    narration.volume = 1.0;
    narration.playbackRate = 1.0;
    if (narration.readyState >= 1) {
      narration.currentTime = targetTime;
      void narration.play().catch(() => {});
    } else {
      const onReady = () => {
        narration.removeEventListener('loadedmetadata', onReady);
        narration.currentTime = videoRef.current?.currentTime ?? targetTime;
        if (videoRef.current && !videoRef.current.paused) {
          void narration.play().catch(() => {});
        }
      };
      narration.addEventListener('loadedmetadata', onReady);
    }
  };

  const handleTogglePlay = async () => {
    const video = videoRef.current;
    const narration = narrationRef.current;
    if (!video) return;

    if (video.paused || video.ended) {
      soundEngine.suspendBgmForMedia(true);
      if (video.ended || video.currentTime >= duration - 0.35) {
        video.currentTime = 0;
        if (narration) narration.currentTime = 0;
        setHasEnded(false);
      }
      setHasStarted(true);
      try {
        await video.play();
        setIsPlaying(true);
        syncPlayNarration(video.currentTime);
      } catch {
        soundEngine.suspendBgmForMedia(false);
        setIsPlaying(false);
      }
    } else {
      video.pause();
      if (narration) narration.pause();
      setIsPlaying(false);
      soundEngine.suspendBgmForMedia(false);
    }
  };

  const seekToTime = async (targetSec: number, autoPlay: boolean) => {
    const video = videoRef.current;
    const narration = narrationRef.current;
    if (!video) return;

    const clamped = Math.max(0, Math.min(duration, targetSec));
    video.currentTime = clamped;
    if (narration && narration.readyState >= 1) {
      narration.currentTime = clamped;
    }
    setCurrentTime(clamped);
    setHasEnded(false);

    if (autoPlay || !video.paused) {
      soundEngine.suspendBgmForMedia(true);
      setHasStarted(true);
      try {
        await video.play();
        setIsPlaying(true);
        syncPlayNarration(clamped);
      } catch {
        soundEngine.suspendBgmForMedia(false);
        setIsPlaying(false);
      }
    } else if (narration) {
      narration.pause();
    }
  };

  const handleSwitchVoice = (nextVoice: NarratorVoice) => {
    if (nextVoice === voice) return;
    const video = videoRef.current;
    const narration = narrationRef.current;
    const currentPos = video ? video.currentTime : 0;
    const wasPlaying = Boolean(video && !video.paused && !video.ended);

    setVoice(nextVoice);

    if (narration) {
      const nextUrl =
        nextVoice === 'male'
          ? HUANG_FAMILY_MALE_NARRATION_URL
          : HUANG_FAMILY_FEMALE_NARRATION_URL;
      narration.pause();
      narration.src = nextUrl;
      narration.load();
      const onLoaded = () => {
        narration.removeEventListener('loadedmetadata', onLoaded);
        const nowPos = videoRef.current ? videoRef.current.currentTime : currentPos;
        narration.currentTime = nowPos;
        narration.muted = !soundEnabled || !narrationOn;
        narration.playbackRate = 1.0;
        if (wasPlaying && videoRef.current && !videoRef.current.paused) {
          void narration.play().catch(() => {});
        }
      };
      narration.addEventListener('loadedmetadata', onLoaded);
    }
  };

  const handleFullscreen = () => {
    const el = stageRef.current || videoRef.current;
    if (!el) return;
    if (document.fullscreenElement) {
      void document.exitFullscreen().catch(() => {});
    } else if (el.requestFullscreen) {
      void el.requestFullscreen().catch(() => {});
    }
  };

  const displayCue = findDisplayCue(currentTime);
  const progressPct = duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0;

  // Keep subtitle strictly single-line on mobile without clipping or wrapping
  useLayoutEffect(() => {
    const updateScale = () => {
      const wrapEl = subtitleWrapRef.current;
      const textEl = subtitleTextRef.current;
      if (!wrapEl || !textEl) return;
      const available = wrapEl.clientWidth;
      const natural = textEl.scrollWidth;
      if (available > 0 && natural > available) {
        setSubtitleScale(Math.max(0.55, (available - 2) / natural));
      } else {
        setSubtitleScale(1);
      }
    };

    updateScale();
    if (typeof ResizeObserver !== 'undefined' && subtitleWrapRef.current) {
      const observer = new ResizeObserver(updateScale);
      observer.observe(subtitleWrapRef.current);
      return () => observer.disconnect();
    }
    window.addEventListener('resize', updateScale);
    return () => window.removeEventListener('resize', updateScale);
  }, [displayCue.text]);

  return (
    <div className="animate-page-enter space-y-6">
      <div className="xuan-paper archive-frame p-5 sm:p-8 space-y-6">
        {/* 頂部章節題頭：橫向一行一行排列 */}
        <header className="space-y-2 border-b border-[#5A6762]/22 pb-4">
          <p className="text-xs tracking-[0.24em] text-[#4A6352] font-serif-tc font-semibold">
            檔案卷宗 · 文學前導短片
          </p>
          <h2 className="font-serif-tc text-2xl sm:text-3xl font-bold text-[#2C3332] leading-snug">
            龍瑛宗〈黃家〉：時光序幕
          </h2>
          <p className="text-sm text-[#555F5B] font-serif-tc leading-relaxed">
            在踏入北埔六大關卡前，先以有聲影像走進日治時期山村「枇杷庄」，聽見黃家兄弟與母親之間未曾說出口的牽掛。
          </p>
        </header>

        {/* 隱藏式同步母帶旁白音軌（全程單一聲線、固定語速、逐句對齊字幕） */}
        <audio
          ref={narrationRef}
          src={narrationSrc}
          preload="auto"
          className="hidden"
        />

        {/* 16:9 典藏放映框 */}
        <section aria-label="龍瑛宗黃家有聲短片播放器" className="space-y-3">
          <div className="p-2 sm:p-2.5 bg-[#EFECE2] border border-[#5E6C67]/38 shadow-sm">
            <div
              ref={stageRef}
              className="relative aspect-video w-full bg-[#1C2221] overflow-hidden select-none"
            >
              <video
                ref={videoRef}
                poster={HUANG_FAMILY_POSTER_URL}
                playsInline
                preload="auto"
                onClick={handleTogglePlay}
                onLoadedMetadata={(e) => {
                  const dur = e.currentTarget.duration;
                  if (Number.isFinite(dur) && dur > 0) {
                    setDuration(dur);
                  }
                  e.currentTarget.volume = 0.78;
                  e.currentTarget.muted = !soundEnabled;
                }}
                onPlay={() => {
                  soundEngine.suspendBgmForMedia(true);
                  setHasStarted(true);
                  setHasEnded(false);
                  setIsPlaying(true);
                }}
                onPause={() => {
                  soundEngine.suspendBgmForMedia(false);
                  if (narrationRef.current) {
                    narrationRef.current.pause();
                  }
                  setIsPlaying(false);
                }}
                onTimeUpdate={(e) => {
                  setCurrentTime(e.currentTarget.currentTime);
                }}
                onEnded={() => {
                  soundEngine.suspendBgmForMedia(false);
                  if (narrationRef.current) {
                    narrationRef.current.pause();
                  }
                  setIsPlaying(false);
                  setHasEnded(true);
                }}
                className="w-full h-full object-cover cursor-pointer block"
              >
                <source src={HUANG_FAMILY_WEB_VIDEO_URL} type="video/mp4" />
                <source src={HUANG_FAMILY_VIDEO_URL} type="video/mp4" />
              </video>

              {/* 初始／片尾輕量播放按鈕：保持影片畫面清晰可見 */}
              {(!hasStarted || hasEnded) && (
                <div
                  onClick={handleTogglePlay}
                  className="absolute inset-0 bg-[#161B1A]/18 hover:bg-[#161B1A]/10 transition-colors flex items-center justify-center cursor-pointer"
                >
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      void handleTogglePlay();
                    }}
                    aria-label={hasEnded ? '重新播放影片' : '播放龍瑛宗黃家旁白影片'}
                    className="w-16 h-16 sm:w-20 sm:h-20 bg-[#A34232]/92 hover:bg-[#823023] text-[#FAF6EC] border-2 border-[#FAF6EC]/90 flex items-center justify-center shadow-xl transition-transform hover:scale-105 cursor-pointer"
                  >
                    {hasEnded ? (
                      <RotateCcw className="w-7 h-7 sm:w-8 sm:h-8" />
                    ) : (
                      <Play className="w-8 h-8 sm:w-9 sm:h-9 fill-current ml-1" />
                    )}
                  </button>
                  <div className="absolute inset-x-3.5 top-3 flex items-center justify-between gap-2 text-[#FAF6EC] pointer-events-none">
                    <span className="px-2.5 py-1 bg-[#1C2221]/68 font-serif-tc text-xs font-bold tracking-[0.14em]">
                      {hasEnded ? '〈黃家〉放映完畢・點擊重新播放' : '龍瑛宗〈黃家〉有聲文學短片'}
                    </span>
                    <span className="px-2 py-1 bg-[#1C2221]/68 font-mono text-xs text-[#EFE9D8] tabular-nums">
                      02:30
                    </span>
                  </div>
                </div>
              )}

              {/* 暫停時居中播放按鈕 */}
              {hasStarted && !isPlaying && !hasEnded && (
                <button
                  type="button"
                  onClick={() => void handleTogglePlay()}
                  aria-label="繼續播放影片"
                  className="absolute inset-0 bg-[#161B1A]/22 flex items-center justify-center cursor-pointer"
                >
                  <span className="w-16 h-16 bg-[#A34232]/92 hover:bg-[#823023] text-[#FAF6EC] border-2 border-[#FAF6EC]/85 flex items-center justify-center shadow-lg transition-transform hover:scale-105">
                    <Play className="w-7 h-7 fill-current ml-0.5" />
                  </span>
                </button>
              )}
            </div>
          </div>

          {/* 整合式放映控制與旁白聲線列 */}
          <div className="bg-[#F4EFE3] border border-[#5A6762]/28 px-3.5 sm:px-4 py-3 space-y-3">
            {/* 影片播放進度軸 */}
            <div className="flex items-center gap-3">
              <span className="font-mono text-xs text-[#4A6352] font-semibold tabular-nums w-11 shrink-0">
                {formatTime(currentTime)}
              </span>

              <div className="relative flex-1 h-5 flex items-center">
                <div className="w-full h-1.5 bg-[#D4DCD7] relative overflow-hidden">
                  <div
                    className="h-full bg-[#A34232] transition-[width] duration-150"
                    style={{ width: `${progressPct}%` }}
                  />
                </div>
                <input
                  type="range"
                  min={0}
                  max={duration}
                  step={0.2}
                  value={currentTime}
                  aria-label="影片播放進度"
                  onChange={(e) => {
                    void seekToTime(Number(e.target.value), isPlaying);
                  }}
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                />
              </div>

              <span className="font-mono text-xs text-[#5A6762] tabular-nums w-11 text-right shrink-0">
                {formatTime(duration)}
              </span>
            </div>

            {/* 播放操作與旁白設定 */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-1 border-t border-[#5A6762]/16">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => void handleTogglePlay()}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-[#2C3332] hover:bg-[#A34232] text-[#FAF6EC] font-serif-tc font-bold text-xs tracking-wider transition-colors cursor-pointer"
                >
                  {isPlaying ? (
                    <>
                      <Pause className="w-3.5 h-3.5" />
                      <span>暫停</span>
                    </>
                  ) : (
                    <>
                      <Play className="w-3.5 h-3.5 fill-current" />
                      <span>{hasStarted && !hasEnded ? '繼續播放' : '播放'}</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => void seekToTime(0, true)}
                  aria-label="從頭重播"
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 border border-[#5A6762]/35 bg-[#FAF6EC] hover:bg-[#E7ECE8] text-[#2C3332] font-serif-tc text-xs transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">重播</span>
                </button>

                <button
                  type="button"
                  onClick={handleFullscreen}
                  aria-label="全螢幕放映"
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 border border-[#5A6762]/35 bg-[#FAF6EC] hover:bg-[#E7ECE8] text-[#2C3332] font-serif-tc text-xs transition-colors cursor-pointer"
                >
                  <Maximize2 className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">全螢幕</span>
                </button>
              </div>

              {/* 旁白開關與聲線選擇 */}
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setNarrationOn((prev) => !prev)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 border font-serif-tc font-bold text-xs transition-colors cursor-pointer ${
                    narrationOn
                      ? 'bg-[#254436] text-[#FAF6EC] border-[#254436]'
                      : 'bg-[#FAF6EC] text-[#5A6762] border-[#5A6762]/35 hover:text-[#2C3332]'
                  }`}
                >
                  {narrationOn ? (
                    <Mic className="w-3.5 h-3.5" />
                  ) : (
                    <MicOff className="w-3.5 h-3.5" />
                  )}
                  <span>{narrationOn ? '旁白：開啟' : '旁白：靜音'}</span>
                </button>

                <div
                  role="group"
                  aria-label="旁白聲線選擇"
                  className="inline-flex border border-[#5A6762]/35 bg-[#FAF6EC]"
                >
                  <button
                    type="button"
                    onClick={() => handleSwitchVoice('male')}
                    className={`px-2.5 py-1.5 font-serif-tc text-xs transition-colors cursor-pointer ${
                      voice === 'male'
                        ? 'bg-[#A34232] text-[#FAF6EC] font-bold'
                        : 'text-[#555F5B] hover:text-[#2C3332]'
                    }`}
                  >
                    沉穩男聲
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSwitchVoice('female')}
                    className={`px-2.5 py-1.5 font-serif-tc text-xs border-l border-[#5A6762]/30 transition-colors cursor-pointer ${
                      voice === 'female'
                        ? 'bg-[#A34232] text-[#FAF6EC] font-bold'
                        : 'text-[#555F5B] hover:text-[#2C3332]'
                    }`}
                  >
                    溫潤女聲
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 當下旁白朗讀文本（全寬，手機版維持單行不跳行） */}
        <section className="bg-[#FAF7EF] border border-[#5A6762]/24 px-3.5 sm:px-5 py-3.5 sm:py-4 space-y-2">
          <div className="flex items-center justify-between gap-2 text-xs font-serif-tc text-[#4A6352]">
            <span className="tracking-[0.18em] font-bold">旁白手稿</span>
            <span className="text-[#6B7672]">
              {!soundEnabled
                ? '全站音效已靜音'
                : !narrationOn
                  ? '旁白已暫停'
                  : isSpeakingNow
                    ? '朗讀中'
                    : '待播'}
            </span>
          </div>
          <div ref={subtitleWrapRef} className="w-full overflow-hidden">
            <p className="font-serif-tc text-[15px] sm:text-[17px] text-[#2C3332] leading-[1.7] whitespace-nowrap">
              <span
                ref={subtitleTextRef}
                className="inline-block whitespace-nowrap origin-left"
                style={
                  subtitleScale < 1
                    ? { transform: `scale(${subtitleScale})` }
                    : undefined
                }
              >
                「{displayCue.text}」
              </span>
            </p>
          </div>
        </section>

        {/* 底部翻頁行動列 */}
        <div className="pt-4 border-t border-[#5A6762]/20 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <p className="text-xs sm:text-sm text-[#555F5B] font-serif-tc leading-relaxed">
            看過〈黃家〉的故事後，下一頁將正式交付「北埔文學通行證」與六道時光探索任務。
          </p>
          <button
            type="button"
            onClick={() => {
              if (narrationRef.current) narrationRef.current.pause();
              soundEngine.suspendBgmForMedia(false);
              soundEngine.playPageTurn();
              onContinue();
            }}
            className="inline-flex items-center justify-center gap-2.5 px-7 py-3 bg-[#A34232] hover:bg-[#823023] text-[#FAF6EC] font-serif-tc font-bold text-sm sm:text-base tracking-[0.2em] shadow-sm transition-colors cursor-pointer shrink-0 whitespace-nowrap"
          >
            進入任務背景
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
