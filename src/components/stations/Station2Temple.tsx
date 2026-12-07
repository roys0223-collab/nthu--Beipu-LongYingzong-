import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  BookmarkCheck,
  CheckCircle2,
  Hand,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import { ASSETS } from '../../data/assets';
import {
  FORTUNE_SLIPS,
  FortuneSlip,
  PRAYER_TOPICS,
  PrayerTopicId,
} from '../../data/fortuneSlips';
import { CollectedFortune } from '../../types';
import { InkImage } from '../InkImage';
import { SealStamp } from '../SealStamp';
import { soundEngine } from '../../utils/sound';

interface Station2TempleProps {
  collectedFortune: CollectedFortune | null;
  isCompleted: boolean;
  onCollectFortune: (fortune: CollectedFortune) => void;
  onComplete: () => void;
}

type DrawPhase = 'select' | 'shaking' | 'emerging' | 'slip' | 'interpreted';

// 跨次抽籤與重返關卡皆生效的亂數不重複籤筒佇列（Fisher-Yates 洗牌）
let remainingFortuneIds: string[] = [];
let globalLastSlipId: string | null = null;

function getRandomInt(maxExclusive: number): number {
  if (maxExclusive <= 1) return 0;
  if (typeof window !== 'undefined' && window.crypto?.getRandomValues) {
    const arr = new Uint32Array(1);
    window.crypto.getRandomValues(arr);
    return arr[0] % maxExclusive;
  }
  return Math.floor(Math.random() * maxExclusive);
}

function drawNextUniqueRandomSlip(excludeId: string | null): FortuneSlip {
  const avoidId = excludeId || globalLastSlipId;

  if (remainingFortuneIds.length === 0) {
    const freshIds = FORTUNE_SLIPS.map((s) => s.id);
    for (let i = freshIds.length - 1; i > 0; i -= 1) {
      const j = getRandomInt(i + 1);
      [freshIds[i], freshIds[j]] = [freshIds[j], freshIds[i]];
    }
    if (avoidId && freshIds.length > 1 && freshIds[0] === avoidId) {
      const swapIdx = 1 + getRandomInt(freshIds.length - 1);
      [freshIds[0], freshIds[swapIdx]] = [freshIds[swapIdx], freshIds[0]];
    }
    remainingFortuneIds = freshIds;
  }

  let nextIdx = 0;
  if (
    avoidId &&
    remainingFortuneIds.length > 1 &&
    remainingFortuneIds[0] === avoidId
  ) {
    nextIdx = 1 + getRandomInt(remainingFortuneIds.length - 1);
  }

  const [pickedId] = remainingFortuneIds.splice(nextIdx, 1);
  globalLastSlipId = pickedId;

  return (
    FORTUNE_SLIPS.find((s) => s.id === pickedId) ||
    FORTUNE_SLIPS[getRandomInt(FORTUNE_SLIPS.length)]
  );
}

export const Station2Temple: React.FC<Station2TempleProps> = ({
  collectedFortune,
  isCompleted,
  onCollectFortune,
  onComplete,
}) => {
  const [selectedTopic, setSelectedTopic] = useState<PrayerTopicId>(
    collectedFortune?.topicId || 'life'
  );
  const [phase, setPhase] = useState<DrawPhase>(
    collectedFortune ? 'interpreted' : 'select'
  );
  const [drawnSlip, setDrawnSlip] = useState<FortuneSlip | null>(
    collectedFortune?.slip || null
  );
  const [isSavedToJournal, setIsSavedToJournal] = useState<boolean>(
    Boolean(collectedFortune)
  );
  const [justStamped, setJustStamped] = useState(false);

  // 搖籤筒手勢互動狀態：按住並來回搖動紅木籤筒累積進度，搖滿即落籤
  const [isGrabbing, setIsGrabbing] = useState(false);
  const [shakeProgress, setShakeProgress] = useState(0);
  const [tubeOffset, setTubeOffset] = useState({ x: 0, y: 0, rot: 0 });
  const [tapHintActive, setTapHintActive] = useState(false);

  const lastSlipIdRef = useRef<string | null>(collectedFortune?.slip.id || null);
  const timersRef = useRef<number[]>([]);
  const progressRef = useRef<number>(0);
  const phaseRef = useRef<DrawPhase>(phase);
  const lastRattleAtRef = useRef<number>(0);
  const dragRef = useRef<{
    active: boolean;
    startX: number;
    startY: number;
    lastX: number;
    lastY: number;
    movedDistance: number;
  }>({
    active: false,
    startX: 0,
    startY: 0,
    lastX: 0,
    lastY: 0,
    movedDistance: 0,
  });

  useEffect(() => {
    phaseRef.current = phase;
  }, [phase]);

  useEffect(() => {
    return () => {
      timersRef.current.forEach((t) => window.clearTimeout(t));
    };
  }, []);

  const currentTopicObj =
    PRAYER_TOPICS.find((t) => t.id === selectedTopic) || PRAYER_TOPICS[0];

  const triggerFortuneReveal = useCallback(() => {
    if (phaseRef.current !== 'select') return;
    phaseRef.current = 'shaking';
    setPhase('shaking');
    setIsGrabbing(false);
    setTubeOffset({ x: 0, y: 0, rot: 0 });
    setTapHintActive(false);
    setIsSavedToJournal(false);
    soundEngine.playBambooRattle();

    const t1 = window.setTimeout(() => {
      soundEngine.playBambooRattle();
    }, 520);

    const chosen = drawNextUniqueRandomSlip(lastSlipIdRef.current);
    lastSlipIdRef.current = chosen.id;

    const t2 = window.setTimeout(() => {
      setDrawnSlip(chosen);
      setPhase('emerging');
      soundEngine.playFortuneStickDrop();
      soundEngine.playTempleBell();
    }, 1150);

    const t3 = window.setTimeout(() => {
      setPhase('slip');
      setShakeProgress(0);
      progressRef.current = 0;
      soundEngine.playPaperUnfold();
    }, 2150);

    timersRef.current.push(t1, t2, t3);
  }, []);

  const advanceShake = useCallback(
    (deltaProgress: number) => {
      if (phaseRef.current !== 'select') return;
      const now = Date.now();
      if (now - lastRattleAtRef.current > 240) {
        lastRattleAtRef.current = now;
        soundEngine.playBambooRattle();
      }
      const next = Math.min(100, progressRef.current + deltaProgress);
      progressRef.current = next;
      setShakeProgress(next);
      if (next >= 100) {
        dragRef.current.active = false;
        triggerFortuneReveal();
      }
    },
    [triggerFortuneReveal]
  );

  // 支援行動裝置實際晃動手機搖籤
  useEffect(() => {
    if (phase !== 'select' || typeof window === 'undefined') return;
    const handleDeviceMotion = (e: DeviceMotionEvent) => {
      const acc = e.accelerationIncludingGravity || e.acceleration;
      if (!acc) return;
      const mag = Math.hypot(acc.x || 0, acc.y || 0, acc.z || 0);
      if (mag > 19) {
        advanceShake(22);
      }
    };
    window.addEventListener('devicemotion', handleDeviceMotion);
    return () => window.removeEventListener('devicemotion', handleDeviceMotion);
  }, [phase, advanceShake]);

  const handleTubePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (phase !== 'select') return;
    e.currentTarget.setPointerCapture(e.pointerId);
    setIsGrabbing(true);
    setTapHintActive(false);
    dragRef.current = {
      active: true,
      startX: e.clientX,
      startY: e.clientY,
      lastX: e.clientX,
      lastY: e.clientY,
      movedDistance: 0,
    };
  };

  const handleTubePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragRef.current.active || phaseRef.current !== 'select') return;
    const dx = e.clientX - dragRef.current.lastX;
    const dy = e.clientY - dragRef.current.lastY;
    const stepDist = Math.hypot(dx, dy);

    dragRef.current.lastX = e.clientX;
    dragRef.current.lastY = e.clientY;
    dragRef.current.movedDistance += stepDist;

    const totalDx = e.clientX - dragRef.current.startX;
    const totalDy = e.clientY - dragRef.current.startY;
    const clampedX = Math.max(-28, Math.min(28, totalDx * 0.45));
    const clampedY = Math.max(-20, Math.min(18, totalDy * 0.4));
    const clampedRot = Math.max(-16, Math.min(16, totalDx * 0.22 + dx * 0.35));
    setTubeOffset({ x: clampedX, y: clampedY, rot: clampedRot });

    if (stepDist >= 4) {
      advanceShake(stepDist * 0.28);
    }
  };

  const handleTubePointerEnd = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragRef.current.active) return;
    const moved = dragRef.current.movedDistance;
    dragRef.current.active = false;
    setIsGrabbing(false);
    setTubeOffset({ x: 0, y: 0, rot: 0 });
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }

    // 若玩家只是單點一下而未搖動，輕輕晃動並提示「請按住來回搖動籤筒」
    if (moved < 24 && phaseRef.current === 'select') {
      soundEngine.playIncenseWoodblock();
      setTapHintActive(true);
      setTubeOffset({ x: 8, y: -4, rot: 7 });
      const t = window.setTimeout(() => {
        setTubeOffset({ x: 0, y: 0, rot: 0 });
      }, 170);
      timersRef.current.push(t);
    }
  };

  // 無障礙鍵盤支援：聚焦籤筒後連續按空白鍵或 Enter 鍵模擬搖動三下
  const handleTubeKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (phase !== 'select') return;
    if (e.key === ' ' || e.key === 'Enter') {
      e.preventDefault();
      setTapHintActive(false);
      setTubeOffset({ x: 12, y: -8, rot: 10 });
      const t = window.setTimeout(() => {
        setTubeOffset({ x: -10, y: -4, rot: -9 });
      }, 110);
      const t2 = window.setTimeout(() => {
        setTubeOffset({ x: 0, y: 0, rot: 0 });
      }, 220);
      timersRef.current.push(t, t2);
      advanceShake(34);
    }
  };

  const handleInterpret = () => {
    soundEngine.playPaperUnfold();
    setPhase('interpreted');
  };

  const handleSaveCard = () => {
    if (!drawnSlip) return;
    soundEngine.playUnlockChime();
    const record: CollectedFortune = {
      slip: drawnSlip,
      topicId: selectedTopic,
      topicLabel: currentTopicObj.label,
      collectedAt: new Date().toLocaleTimeString('zh-TW', {
        hour: '2-digit',
        minute: '2-digit',
      }),
    };
    onCollectFortune(record);
    setIsSavedToJournal(true);
  };

  const handleFinishStation = () => {
    if (drawnSlip && !isSavedToJournal) {
      handleSaveCard();
    }
    soundEngine.playStampThud();
    setJustStamped(true);
    onComplete();
  };

  return (
    <div className="space-y-6">
      {/* 慈天宮水墨情境橫幅 + 嫋嫋香煙動畫 */}
      <div className="relative overflow-hidden border border-[#593E2B]/35 bg-[#261810]">
        <div className="relative h-48 sm:h-56 w-full">
          <InkImage
            src={ASSETS.citiangongTemple}
            alt="北埔慈天宮水墨意境插畫"
            fallbackTitle="北埔慈天宮"
            className="w-full h-full object-cover opacity-85"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#24160E]/92 via-[#24160E]/45 to-[#24160E]/20" />

          {/* 動態香煙與紅燈微光 */}
          <svg
            aria-hidden="true"
            className="absolute bottom-8 left-1/2 -translate-x-1/2 w-24 h-28 pointer-events-none opacity-75"
            viewBox="0 0 80 100"
            fill="none"
          >
            <path
              className="animate-incense-1"
              d="M36 86 C30 68, 46 54, 38 36 C32 22, 42 12, 39 4"
              stroke="#F4E8D1"
              strokeWidth="2.2"
              strokeLinecap="round"
            />
            <path
              className="animate-incense-2"
              d="M46 88 C52 70, 38 56, 46 38 C52 24, 42 14, 46 6"
              stroke="#EAD7B7"
              strokeWidth="1.6"
              strokeLinecap="round"
            />
          </svg>

          <div className="absolute inset-x-0 bottom-0 p-5 sm:p-6 text-[#FAF5E8]">
            <p className="text-xs tracking-widest text-[#E5C9A3]">
              第二站 · 慈天宮 · 時光祈願與解籤體驗
            </p>
            <h3 className="font-serif-tc text-xl sm:text-2xl font-bold mt-1">
              香煙裊裊，靜心搖籤祈願
            </h3>
            <p className="text-xs sm:text-sm text-[#EFE3CE]/95 mt-1.5 max-w-2xl leading-relaxed">
              走進慈天宮，感受北埔居民的信仰文化。先選定心中祈願主題，再親手按住並來回搖動紅木籤筒，搖出屬於你的詩籤。
            </p>
          </div>
        </div>
      </div>

      {/* 主互動舞台：抽籤筒（僅能搖動籤筒抽籤） & 祈願選擇 */}
      {(phase === 'select' || phase === 'shaking' || phase === 'emerging') && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          {/* 左側：台灣懷舊水墨淡彩・慈天宮殿內祈籤案桌 × 可搖動工筆水墨求籤筒 */}
          <div className="lg:col-span-5 archive-frame border border-[#593E2B]/45 min-h-[430px] sm:min-h-[465px] relative overflow-hidden flex flex-col items-center justify-between p-5 bg-[#F6EFE0] shadow-[0_14px_30px_-14px_rgba(68,45,26,0.32)]">
            <img
              src={ASSETS.templeShrineBg}
              alt="台灣懷舊水墨淡彩慈天宮殿內供桌與紅燈籠祈籤情境"
              referrerPolicy="no-referrer"
              className="absolute inset-0 w-full h-full object-cover object-bottom select-none pointer-events-none"
            />

            <div
              aria-hidden="true"
              className="absolute inset-2.5 border border-[#593E2B]/25 pointer-events-none z-10"
            />

            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-b from-[#F8F1E2]/78 via-transparent via-32% to-[#EFE3CB]/78 pointer-events-none"
            />

            {/* 殿內香爐嫋嫋上升的淡墨微煙 */}
            <svg
              aria-hidden="true"
              className="absolute top-[22%] left-1/2 -translate-x-1/2 w-28 h-36 pointer-events-none opacity-55 z-10"
              viewBox="0 0 100 130"
              fill="none"
            >
              <path
                className="animate-incense-1"
                d="M48 118 C38 92, 62 74, 48 50 C40 32, 56 18, 52 6"
                stroke="#8A7966"
                strokeWidth="1.8"
                strokeLinecap="round"
              />
              <path
                className="animate-incense-2"
                d="M58 122 C66 96, 46 78, 60 54 C66 38, 54 22, 58 10"
                stroke="#A89884"
                strokeWidth="1.3"
                strokeLinecap="round"
              />
            </svg>

            {/* 頂部文藝水墨落款眉標 */}
            <div className="relative z-20 text-center space-y-1.5 pt-1">
              <div className="inline-flex items-center gap-2 px-3 py-0.5 bg-[#FAF4E6]/88 border border-[#593E2B]/25">
                <span className="inline-flex items-center justify-center w-4 h-4 border border-[#9B3526] text-[10px] font-serif-tc font-bold text-[#9B3526] leading-none">
                  祈
                </span>
                <span className="font-serif-tc text-[11px] tracking-[0.24em] text-[#593E2B]">
                  慈天宮殿內案桌・親手搖籤
                </span>
              </div>
              <p className="font-serif-tc text-sm sm:text-[15px] font-bold text-[#2D1C10] tracking-[0.16em] drop-shadow-[0_1px_5px_rgba(250,244,230,0.96)]">
                {phase === 'select' &&
                  (isGrabbing
                    ? '左右或上下來回搖動籤筒……'
                    : '按住紅木籤筒・來回搖動求籤')}
                {phase === 'shaking' && '竹韻清響・靜候靈籤現身……'}
                {phase === 'emerging' && `靈籤徐升・${drawnSlip?.number || ''}`}
              </p>
            </div>

            {/* 中央前景：座落於水墨翹頭供桌上的工筆水墨求籤筒（僅能搖動求籤） */}
            <div className="relative z-20 w-full flex-1 flex items-end justify-center pt-5 pb-5 sm:pb-6 select-none">
              <div
                aria-hidden="true"
                className={`absolute top-8 left-1/2 -translate-x-1/2 translate-x-4 w-40 h-40 rounded-full transition-all duration-500 pointer-events-none ${
                  phase === 'emerging'
                    ? 'bg-[#D69B46]/35 blur-2xl opacity-100 scale-110'
                    : phase === 'shaking' || isGrabbing
                      ? 'bg-[#B94632]/26 blur-xl opacity-90 scale-105'
                      : 'bg-[#E5C994]/22 blur-xl opacity-55 scale-95'
                }`}
              />

              <div
                aria-hidden="true"
                className="absolute bottom-4 sm:bottom-5 left-1/2 -translate-x-1/2 translate-x-5 w-32 h-5 rounded-full bg-[#3A2515]/32 blur-[5px] pointer-events-none"
              />

              {/* 自籤筒中緩緩升起的那支水墨紅頭竹籤 */}
              <div
                className={`absolute bottom-40 left-1/2 -translate-x-1/2 translate-x-5 z-10 transition-all duration-700 ease-out pointer-events-none ${
                  phase === 'emerging'
                    ? '-translate-y-24 opacity-100 scale-105'
                    : 'translate-y-10 opacity-0 scale-95'
                }`}
              >
                <div className="w-7 h-40 rounded-t-[3px] bg-gradient-to-r from-[#D5AE6E] via-[#F2D9A2] to-[#C49856] border-[1.5px] border-[#352315] shadow-[0_8px_18px_rgba(53,35,21,0.32),0_0_16px_rgba(214,155,70,0.4)] flex flex-col items-center overflow-hidden">
                  <div className="w-full h-7 bg-gradient-to-b from-[#AF3627] to-[#8C271C] border-b border-[#352315]/70 flex items-center justify-center">
                    <span className="text-[9px] font-serif-tc font-bold text-[#F9E8C6]">
                      籤
                    </span>
                  </div>
                  <span
                    className="mt-2 font-serif-tc text-xs font-bold text-[#2B190C] tracking-[0.2em]"
                    style={{ writingMode: 'vertical-rl' }}
                  >
                    {drawnSlip?.number || '祈福籤'}
                  </span>
                </div>
              </div>

              {/* 可按住拖曳搖動的工筆水墨紅木求籤筒 */}
              <div
                role="slider"
                tabIndex={phase === 'select' ? 0 : -1}
                aria-label="按住並來回搖動紅木求籤筒抽籤（鍵盤可連按空白鍵搖動）"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={Math.round(shakeProgress)}
                onPointerDown={handleTubePointerDown}
                onPointerMove={handleTubePointerMove}
                onPointerUp={handleTubePointerEnd}
                onPointerCancel={handleTubePointerEnd}
                onKeyDown={handleTubeKeyDown}
                style={{
                  touchAction: 'none',
                  transform:
                    phase === 'select'
                      ? `translate(calc(16px + ${tubeOffset.x}px), ${tubeOffset.y}px) rotate(${tubeOffset.rot}deg)`
                      : undefined,
                }}
                className={`relative z-20 p-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9B3526] rounded-md select-none ${
                  phase === 'shaking'
                    ? 'translate-x-4 animate-cylinder-shake cursor-wait'
                    : phase === 'select'
                      ? isGrabbing
                        ? 'cursor-grabbing'
                        : 'cursor-grab hover:brightness-[1.03] transition-transform duration-150'
                      : 'translate-x-4 cursor-default'
                }`}
              >
                <img
                  src={ASSETS.templeFortuneCylinder}
                  alt="台灣懷舊水墨淡彩手繪雕花紅木求籤筒與朱紅頭竹籤"
                  referrerPolicy="no-referrer"
                  draggable={false}
                  className="h-[222px] sm:h-[250px] w-auto object-contain drop-shadow-[0_10px_14px_rgba(45,28,16,0.36)] pointer-events-none"
                />
              </div>
            </div>

            {/* 搖籤進度與操作提示 */}
            <div className="relative z-20 w-full max-w-[280px] space-y-2">
              {phase === 'select' && (
                <div className="bg-[#FAF4E6]/92 border border-[#593E2B]/30 px-3 py-2 space-y-1.5 shadow-xs">
                  <div className="flex items-center justify-between text-[11px] font-serif-tc">
                    <span className="inline-flex items-center gap-1 font-bold text-[#9B3526]">
                      <Hand className="w-3 h-3" />
                      搖動籤筒進度
                    </span>
                    <span className="font-mono text-[#4A3524] tabular-nums">
                      {Math.round(shakeProgress)}%
                    </span>
                  </div>
                  <div className="h-1.5 w-full bg-[#E3D8C3] overflow-hidden">
                    <div
                      className="h-full bg-[#9B3526] transition-[width] duration-75"
                      style={{ width: `${shakeProgress}%` }}
                    />
                  </div>
                  <p className="text-[11px] font-serif-tc text-[#3F2A1A] text-center leading-snug">
                    {tapHintActive
                      ? '請按住籤筒左右或上下「來回搖動」，即可搖出靈籤！'
                      : '按住紅木籤筒左右／上下搖動（手機亦可輕晃）'}
                  </p>
                </div>
              )}
              {phase !== 'select' && (
                <p className="px-3 py-1 bg-[#FAF3E4]/92 border border-[#593E2B]/28 text-[11px] font-serif-tc tracking-wider text-[#3F2A1A] text-center shadow-xs">
                  走讀遊戲抽籤體驗・非廟方正式求籤儀式
                </p>
              )}
            </div>
          </div>

          {/* 右側：祈願主題選擇與搖籤引導（不提供按鈕抽籤，僅能搖動左側籤筒） */}
          <div className="lg:col-span-7 xuan-paper archive-frame p-6 space-y-5">
            <div>
              <p className="text-xs tracking-widest text-[#254436] font-medium">
                第一步 · 選擇心中祈願主題
              </p>
              <h4 className="font-serif-tc text-xl font-bold text-[#352315] mt-1">
                此刻，你最想向時光詢問哪件事？
              </h4>
            </div>

            <div
              className="grid grid-cols-2 sm:grid-cols-3 gap-2.5"
              role="radiogroup"
              aria-label="祈願主題選擇"
            >
              {PRAYER_TOPICS.map((topic) => {
                const active = selectedTopic === topic.id;
                return (
                  <button
                    key={topic.id}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    disabled={phase !== 'select'}
                    onClick={() => {
                      soundEngine.playIncenseWoodblock();
                      setSelectedTopic(topic.id);
                    }}
                    className={`tactile-interactive px-3.5 py-3 text-left border cursor-pointer disabled:opacity-60 flex items-center justify-between gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9B3526] ${
                      active
                        ? 'border-2 border-[#9B3526] bg-[#9B3526] text-[#FAF5E8] shadow-[0_6px_14px_-6px_rgba(155,53,38,0.48)]'
                        : 'border-[#593E2B]/35 bg-[#FFFDF8] text-[#352315] shadow-xs hover:bg-[#F3E8D4] hover:border-[#9B3526]/65'
                    }`}
                  >
                    <span className="font-serif-tc font-bold text-sm block whitespace-nowrap truncate">
                      {topic.label}
                    </span>
                    {active && (
                      <CheckCircle2 className="w-4 h-4 text-[#FAF5E8] shrink-0" />
                    )}
                  </button>
                );
              })}
            </div>

            <div className="text-xs sm:text-sm text-[#4F3B29] bg-[#F2E8D4] px-4 py-3 border border-[#593E2B]/22 space-y-1">
              <p className="font-serif-tc font-bold text-[#9B3526] text-xs tracking-wider">
                目前祈願解讀切角 · {currentTopicObj.label}
              </p>
              <p className="leading-relaxed">
                {currentTopicObj.promptHint}（同一支籤之原始詩句保持不變，僅從不同生活切角為你解讀。）
              </p>
            </div>

            <div className="p-4 bg-[#FAF4E8] border border-[#9B3526]/30 flex items-start gap-3">
              <Hand className="w-4 h-4 text-[#9B3526] shrink-0 mt-0.5" />
              <div className="space-y-1 text-xs sm:text-sm font-serif-tc">
                <p className="font-bold text-[#9B3526]">
                  第二步 · 親手搖動紅木籤筒求籤
                </p>
                <p className="text-[#4F3B29] leading-relaxed">
                  已默念祈願主題「<strong className="text-[#352315]">{currentTopicObj.label}</strong>」後，請在左側案桌<strong>按住紅木籤筒並左右或上下來回搖動</strong>，待搖籤進度滿格，靈籤便會緩緩升起。
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 籤詩呈現與解讀畫面 */}
      {(phase === 'slip' || phase === 'interpreted') && drawnSlip && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* 左側：傳統紅色／米黃復古籤詩紙 */}
          <div className="lg:col-span-5 flex flex-col items-center">
            <div className="w-full max-w-[330px] bg-[#9B3526] p-2.5 shadow-[0_14px_30px_-10px_rgba(123,38,26,0.38)] animate-page-enter">
              <div className="bg-[#FAF2E1] border-2 border-[#7B261A] p-5 relative">
                <div className="flex items-center justify-between text-[11px] text-[#9B3526] border-b border-[#9B3526]/30 pb-2">
                  <span className="font-serif-tc font-bold tracking-widest">
                    品味北埔 · 慈天宮體驗
                  </span>
                  <span className="font-serif-tc">
                    主題：{currentTopicObj.label}
                  </span>
                </div>

                <p className="text-center text-[11px] text-[#7B261A] font-medium mt-2.5 tracking-wider">
                  走讀遊戲祈福籤・非廟方正式籤詩
                </p>

                <div className="mt-3 text-center">
                  <div className="inline-block border border-[#9B3526] px-4 py-1 text-sm font-serif-tc font-bold text-[#9B3526] tracking-widest">
                    {drawnSlip.number}
                  </div>
                  <h4 className="font-serif-tc text-xl font-black text-[#352315] mt-2.5 tracking-wider">
                    {drawnSlip.title}
                  </h4>
                  {drawnSlip.luckLevel && (
                    <p className="text-xs font-serif-tc font-bold text-[#9B3526] mt-1">
                      {drawnSlip.luckLevel}
                    </p>
                  )}
                </div>

                <div className="my-5 py-5 px-4 bg-[#F4E7CE] border-y border-[#9B3526]/25 flex justify-center">
                  <div className="space-y-2 text-center font-serif-tc text-lg sm:text-xl font-bold text-[#352315] tracking-[0.25em] leading-relaxed">
                    {drawnSlip.poem.map((line, i) => (
                      <p key={i}>{line}</p>
                    ))}
                  </div>
                </div>

                {phase === 'slip' ? (
                  <button
                    type="button"
                    onClick={handleInterpret}
                    className="tactile-interactive w-full py-3 bg-[#9B3526] hover:bg-[#7B261A] text-[#FAF5E8] font-serif-tc font-bold text-sm tracking-widest cursor-pointer flex items-center justify-center gap-2"
                  >
                    <Sparkles className="w-4 h-4" />
                    解讀我的詩籤
                  </button>
                ) : (
                  <div className="flex items-center justify-between text-[11px] text-[#66503C] pt-1">
                    <span>已展開詩籤解讀</span>
                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.playPageTurn();
                        progressRef.current = 0;
                        setShakeProgress(0);
                        setTapHintActive(false);
                        setPhase('select');
                      }}
                      className="inline-flex items-center gap-1 text-[#9B3526] hover:underline cursor-pointer"
                    >
                      <RotateCcw className="w-3 h-3" />
                      重新搖籤抽一支
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* 右側：解籤詳解、電子祈福籤收藏與關卡完成 */}
          <div className="lg:col-span-7 space-y-5">
            {phase === 'slip' ? (
              <div className="xuan-paper archive-frame p-6 sm:p-8 text-center space-y-4">
                <p className="font-serif-tc text-lg font-bold text-[#352315]">
                  詩籤已抽出，請先靜讀詩句
                </p>
                <p className="text-sm text-[#66503C] leading-relaxed max-w-md mx-auto">
                  傳統解籤往往從反覆吟誦詩文開始。感受文字裡的畫面後，點擊「解讀我的詩籤」查看對應「{currentTopicObj.label}」的白話寓意與生活提醒。
                </p>
                <button
                  type="button"
                  onClick={handleInterpret}
                  className="tactile-interactive px-6 py-2.5 bg-[#254436] hover:bg-[#1B3328] text-[#FAF5E8] font-serif-tc font-bold text-sm tracking-widest cursor-pointer"
                >
                  解讀我的詩籤
                </button>
              </div>
            ) : (
              <>
                <div className="xuan-paper archive-frame p-6 space-y-4 animate-page-enter">
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#593E2B]/15">
                    <h4 className="font-serif-tc text-lg font-bold text-[#352315]">
                      詩籤白話解讀
                    </h4>
                    <span className="text-xs text-[#254436] font-medium">
                      祈願主題：{currentTopicObj.label}
                    </span>
                  </div>

                  <div>
                    <p className="text-xs font-medium text-[#9B3526] tracking-wider">
                      依「{currentTopicObj.label}」切入解讀
                    </p>
                    <p className="text-sm sm:text-base text-[#352315] leading-relaxed mt-1">
                      {drawnSlip.topicAngles[selectedTopic]}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-[#593E2B]/15">
                    <p className="text-xs font-medium text-[#66503C] tracking-wider">
                      白話解釋
                    </p>
                    <p className="text-sm text-[#352315] leading-relaxed mt-1">
                      {drawnSlip.plainExplanation}
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3 border-t border-[#593E2B]/15">
                    <div>
                      <p className="text-xs font-medium text-[#254436] tracking-wider">
                        詩籤寓意
                      </p>
                      <p className="font-serif-tc text-sm font-bold text-[#352315] mt-1">
                        {drawnSlip.meaning}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs font-medium text-[#254436] tracking-wider">
                        給你的生活提醒
                      </p>
                      <p className="text-sm text-[#352315] mt-1 leading-relaxed">
                        {drawnSlip.lifeReminder}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="bg-[#254436] text-[#F5ECD9] p-5 border border-[#A68A5B]/60 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#A68A5B]/35 pb-2.5">
                    <div className="text-xs tracking-widest text-[#E5D4B3]">
                      電子祈福籤 · 品味北埔 · 慈天宮
                    </div>
                    <span className="text-[11px] text-[#E5D4B3]">
                      {drawnSlip.number} · {currentTopicObj.label}
                    </span>
                  </div>
                  <p className="font-serif-tc text-sm sm:text-base tracking-widest text-[#FAF5E8]">
                    {drawnSlip.poem.join(' ')}
                  </p>
                  <p className="text-xs text-[#E5D4B3]/90 leading-relaxed">
                    {drawnSlip.topicAngles[selectedTopic]}
                  </p>
                  <div className="pt-2 flex flex-wrap items-center justify-between gap-3">
                    <span className="text-[11px] text-[#D7C39E]">
                      走讀遊戲祈福籤・非廟方正式籤詩
                    </span>
                    <button
                      type="button"
                      onClick={handleSaveCard}
                      className={`tactile-interactive inline-flex items-center gap-1.5 px-4 py-2 text-xs font-serif-tc font-bold tracking-wider cursor-pointer whitespace-nowrap ${
                        isSavedToJournal
                          ? 'bg-[#A68A5B] text-[#1F2D24]'
                          : 'bg-[#FAF5E8] text-[#254436] hover:bg-[#EFE2C6]'
                      }`}
                    >
                      <BookmarkCheck className="w-4 h-4" />
                      {isSavedToJournal
                        ? '已收藏至手札（可於頂部隨時查看）'
                        : '收藏我的祈福籤'}
                    </button>
                  </div>
                </div>

                <div className="xuan-paper-warm border border-[#593E2B]/25 p-5 space-y-4">
                  <p className="font-serif-tc text-base font-bold text-[#352315]">
                    「祈願完成，願你帶著一份平靜，繼續走向自己的旅程。」
                  </p>
                  <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                    <div className="flex items-center gap-4">
                      <SealStamp
                        stationId={2}
                        char="祈"
                        label="第二版・慈天宮"
                        unlocked={isCompleted}
                        justStamped={justStamped}
                        size="sm"
                      />
                      <div className="text-xs text-[#593E2B] space-y-1">
                        <p className="font-serif-tc font-bold text-sm text-[#352315]">
                          紀念小物：慈天宮建築插畫祈福小卡（茜色套印版）
                        </p>
                        <p className="leading-relaxed">
                          線上抽籤為前導文化體驗，不代表已在慈天宮完成正式求籤，也不取代實際參拜與現場活動。
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={handleFinishStation}
                      className="tactile-interactive inline-flex items-center gap-1.5 px-5 py-2.5 bg-[#C83526] hover:bg-[#A22A1E] text-[#FAF5E8] font-serif-tc font-bold text-sm tracking-wider cursor-pointer whitespace-nowrap shrink-0"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      {isCompleted ? '已套印・返回地圖' : '蓋下套印並完成此關'}
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
