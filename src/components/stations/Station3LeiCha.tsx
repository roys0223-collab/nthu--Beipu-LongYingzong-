import React, { useState, useRef, useEffect } from 'react';
import { BookmarkCheck, CheckCircle2, Droplets, Feather, Lock, RotateCw } from 'lucide-react';
import { ASSETS } from '../../data/assets';
import {
  COASTER_PHRASES,
  COASTER_THEMES,
} from '../../data/coasterPhrases';
import { LEICHA_INGREDIENTS } from '../../data/gameContent';
import { CustomCoasterState } from '../../types';
import { CustomCoasterArtwork } from '../CustomCoasterArtwork';
import { SealStamp } from '../SealStamp';
import { soundEngine } from '../../utils/sound';

interface Station3LeiChaProps {
  coasterState: CustomCoasterState;
  isCompleted: boolean;
  onUpdateCoaster: (next: CustomCoasterState) => void;
  onComplete: () => void;
}

export const Station3LeiCha: React.FC<Station3LeiChaProps> = ({
  coasterState,
  isCompleted,
  onUpdateCoaster,
  onComplete,
}) => {
  // Part A: 實際可操作的擂茶 DIY 狀態
  const [addedIngredients, setAddedIngredients] = useState<string[]>([]);
  const [activeToolInfo, setActiveToolInfo] = useState<string>(
    '坐上廟前街三十九號的舊裁縫機茶桌——自由點選右側喜愛的客家茶料（不限種類數）投入「手拉坯擂缽」，即可握住番石榴木「擂棒」順時針畫圓細磨！'
  );
  const [grindProgress, setGrindProgress] = useState<number>(0); // 0 - 100
  const [pestleAngle, setPestleAngle] = useState<number>(0);
  const [isPouring, setIsPouring] = useState<boolean>(false);
  const [pourProgress, setPourProgress] = useState<number>(0); // 0 - 100
  const [isBrewed, setIsBrewed] = useState<boolean>(false);
  const [justStamped, setJustStamped] = useState<boolean>(false);

  const isDraggingRef = useRef<boolean>(false);
  const lastAngleRef = useRef<number | null>(null);
  const mortarRef = useRef<HTMLDivElement | null>(null);
  const lastSoundTimeRef = useRef<number>(0);

  const hasAnyIngredient = addedIngredients.length >= 1;
  const grindComplete = grindProgress >= 100;

  const selectedPhrase =
    COASTER_PHRASES.find((p) => p.id === coasterState.phraseId) ||
    COASTER_PHRASES[0];
  const selectedTheme =
    COASTER_THEMES.find((t) => t.id === coasterState.themeId) ||
    COASTER_THEMES[0];

  const handleAddIngredient = (id: string, name: string, description: string) => {
    setActiveToolInfo(`【${name}】${description}`);
    if (!addedIngredients.includes(id)) {
      soundEngine.playIngredientPour(id);
      setAddedIngredients((prev) => [...prev, id]);
    }
  };

  const advanceGrinding = (deltaProgress: number, newAngle: number) => {
    if (!hasAnyIngredient || grindComplete) return;
    setPestleAngle(newAngle);
    setGrindProgress((prev) => {
      const next = Math.min(100, prev + deltaProgress);
      if (next >= 100 && prev < 100) {
        soundEngine.playUnlockChime();
        setActiveToolInfo(
          '研磨完成！茶料已磨成細緻出油的翠綠茶膏，請點擊上方陶壺圖示沖入滾燙熱水。'
        );
      } else if (next >= 50 && prev < 50) {
        setActiveToolInfo(
          '茶香與堅果油脂正緩緩散開，繼續畫圓研磨至細滑膏狀！'
        );
      }
      return next;
    });

    const now = Date.now();
    if (now - lastSoundTimeRef.current > 140) {
      soundEngine.playMortarGrind(grindProgress);
      lastSoundTimeRef.current = now;
    }
  };

  const handleMortarPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDraggingRef.current || !hasAnyIngredient || grindComplete) return;
    const el = mortarRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const angle = Math.atan2(e.clientY - cy, e.clientX - cx);

    if (lastAngleRef.current !== null) {
      let diff = angle - lastAngleRef.current;
      if (diff > Math.PI) diff -= 2 * Math.PI;
      if (diff < -Math.PI) diff += 2 * Math.PI;
      const absDiff = Math.abs(diff);
      if (absDiff > 0.04 && absDiff < 1.2) {
        advanceGrinding(absDiff * 5.8, (angle * 180) / Math.PI);
      }
    }
    lastAngleRef.current = angle;
  };

  const handleClickGrind = () => {
    if (!hasAnyIngredient || grindComplete) return;
    advanceGrinding(14, pestleAngle + 55);
  };

  // 沖入熱水動態計時器（約 2.4 秒緩緩注入缽心並暈開茶膏）
  useEffect(() => {
    if (!isPouring) return;
    const timer = window.setInterval(() => {
      setPourProgress((prev) => {
        const next = Math.min(100, prev + 1.8);
        if (next >= 100) {
          window.clearInterval(timer);
          setIsPouring(false);
          setIsBrewed(true);
          soundEngine.playUnlockChime();
          setActiveToolInfo(
            '熱水沖開茶膏，一碗溫潤清香的北埔客家擂茶完成！接著在下方挑選文學詞語並刻上你的名字，製作專屬杯墊吧。'
          );
          return 100;
        }
        return next;
      });
    }, 40);
    return () => window.clearInterval(timer);
  }, [isPouring]);

  const handleBrewTea = () => {
    if (isPouring) return;
    soundEngine.playWaterPour(2.4);
    setIsBrewed(false);
    setPourProgress(0);
    setIsPouring(true);
    setActiveToolInfo(
      '提起古樸手拉坯陶壺，滾燙山泉水如銀絲緩緩注入缽心，將翠綠茶膏與堅果油脂漸漸沖開，滿室茶香四溢⋯⋯'
    );
  };

  const canStamp = isCompleted || isBrewed;

  const handleCollectCoaster = () => {
    soundEngine.playUnlockChime();
    onUpdateCoaster({ ...coasterState, confirmed: true });
  };

  const handleConfirmCoaster = () => {
    if (!canStamp) {
      soundEngine.playWoodKnockWrong();
      return;
    }
    soundEngine.playStampThud();
    onUpdateCoaster({ ...coasterState, confirmed: true });
    setJustStamped(true);
    onComplete();
  };

  const pestleX = Math.cos((pestleAngle * Math.PI) / 180) * 28;
  const pestleY = Math.sin((pestleAngle * Math.PI) / 180) * 23;

  const ritualStageIndex = isBrewed || isPouring
    ? 3
    : grindComplete
      ? 2
      : hasAnyIngredient
        ? 1
        : 0;

  const teaCaptionWhisper = isPouring
    ? '滾燙山泉・注缽沖韻'
    : isBrewed
      ? '翠湯浮香・慢品北埔'
      : grindComplete
        ? '翠膏出油・點上方陶壺沖水'
        : hasAnyIngredient
          ? '順時針畫圓・細磨茶香'
          : '自由投料・不限幾種';

  const ingredientLabels = ['料壹', '料貳', '料參', '料肆'];
  const ingredientThumbs: Record<string, string> = {
    tea: ASSETS.leichaIngTeaLeaves,
    sesame: ASSETS.leichaIngSesame,
    peanut: ASSETS.leichaIngPeanuts,
    grains: ASSETS.leichaIngGrains,
  };

  return (
    <div className="space-y-8">
      {/* 文藝開篇：三十九號北埔擂茶創始店・水墨茶舖畫幅與風物誌 */}
      <article className="xuan-paper archive-frame border border-[#593E2B]/35 overflow-hidden bg-[#FAF5E8]">
        {/* 上半部：完整呈現台灣懷舊水墨淡彩「三十九號北埔擂茶」店景畫幅 */}
        <div className="relative p-3 sm:p-4 pb-0">
          <div className="relative overflow-hidden border border-[#593E2B]/30 bg-[#F4ECDC]">
            <img
              src={ASSETS.leichaShop39Hero}
              alt="三十九號北埔擂茶創始店台灣懷舊水墨淡彩插畫，呈現山西老木門、舊裁縫機茶桌、手拉坯陶藝擂缽與翠綠擂茶"
              referrerPolicy="no-referrer"
              className="w-full h-56 sm:h-72 md:h-80 object-cover object-center select-none"
            />
            {/* 四角極細水墨裝裱線 */}
            <div
              aria-hidden="true"
              className="absolute inset-2 border border-[#593E2B]/20 pointer-events-none"
            />
            {/* 左下角門牌標記（不遮擋招牌與桌面主景） */}
            <div className="absolute bottom-3 left-3 bg-[#FAF5E8]/92 border border-[#593E2B]/35 px-3 py-1 flex items-center gap-2 shadow-xs">
              <span className="inline-flex items-center justify-center w-4 h-4 border border-[#A34232] text-[10px] font-serif-tc font-bold text-[#A34232] leading-none">
                茶
              </span>
              <span className="font-serif-tc text-[11px] tracking-[0.2em] text-[#352315] font-medium">
                北埔廟前街 39 號・創始茶舖寫生
              </span>
            </div>
          </div>
        </div>

        {/* 下半部：三十九號北埔擂茶文藝卷首與三景風物誌 */}
        <div className="p-5 sm:p-7 space-y-5">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-4 border-b border-[#593E2B]/20">
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2 text-xs tracking-[0.24em] text-[#2C4C3B] font-serif-tc font-semibold">
                <span>第三站 · 三十九號北埔擂茶創始店</span>
                <span className="text-[#593E2B]/40">｜</span>
                <span className="text-[#8E4B2E]">前身・北埔小鎮藝舖（1997）</span>
              </div>
              <h3 className="font-serif-tc text-2xl sm:text-[26px] font-bold text-[#2F2116] tracking-wide">
                一缽慢磨山城歲月：三十九號茶席與文學杯墊
              </h3>
              <p className="text-xs sm:text-sm text-[#5A4736] leading-relaxed max-w-2xl font-serif-tc">
                推開慈天宮旁那扇帶著鐵飾的山西老木門，屋裡滿是手拉坯陶缽與舊式裁縫機改造的茶桌。這裡是全臺第一家將客家擂茶化為清甜風味的創始老舖——讓我們坐進老街茶香裡，慢磨一碗翠綠擂茶，再題一枚龍瑛宗色譜文學杯墊。
              </p>
            </div>
            <div className="shrink-0 text-left md:text-right border-l-2 md:border-l-0 md:border-r-2 border-[#A34232]/70 pl-3 md:pl-0 md:pr-3 py-0.5">
              <p className="font-serif-tc text-[11px] tracking-[0.22em] text-[#A34232] font-bold">
                茶舖兩重雅趣
              </p>
              <p className="font-serif-tc text-xs text-[#4F3D2D] mt-0.5">
                壹・手拉坯擂茶 DIY 體驗
              </p>
              <p className="font-serif-tc text-xs text-[#4F3D2D]">
                貳・龍瑛宗色彩文學杯墊
              </p>
            </div>
          </div>

          {/* 三十九號茶舖三景風物微誌 */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-1">
            <div className="border-l border-[#593E2B]/25 pl-3.5 space-y-1">
              <p className="font-serif-tc text-xs font-bold tracking-[0.18em] text-[#2C4C3B]">
                壹景・老木門與縫紉機桌
              </p>
              <p className="text-xs text-[#5E4B3A] leading-relaxed">
                美術系創辦人蒐藏的老件空間——山西古木大門、黑鐵裁縫機腳改製茶桌與圓木凳，讓品茶成為一場懷舊藝文小憩。
              </p>
            </div>
            <div className="border-l border-[#593E2B]/25 pl-3.5 space-y-1">
              <p className="font-serif-tc text-xs font-bold tracking-[0.18em] text-[#2C4C3B]">
                貳景・自家窯燒手拉坯擂缽
              </p>
              <p className="text-xs text-[#5E4B3A] leading-relaxed">
                壁架上成排溫潤陶缽皆出自陶藝工坊手拉坯燒製，內壁刻有細密放射溝紋，搭配堅實番石榴木擂棒越磨越潤。
              </p>
            </div>
            <div className="border-l border-[#593E2B]/25 pl-3.5 space-y-1">
              <p className="font-serif-tc text-xs font-bold tracking-[0.18em] text-[#2C4C3B]">
                參景・創始甜韻與客家茶點
              </p>
              <p className="text-xs text-[#5E4B3A] leading-relaxed">
                改良傳統鹹味為溫潤清甜，熱水沖開茶葉與堅果油脂，灑上酥香玄米米香、佐客家麻糬，是北埔老街最難忘的記憶。
              </p>
            </div>
          </div>
        </div>
      </article>

      {/* 互動一：實際可玩的三十九號擂茶 DIY 體驗 */}
      <section className="xuan-paper archive-frame border border-[#593E2B]/32 p-5 sm:p-7 space-y-5 bg-[#FAF5E9]">
        <div className="flex flex-wrap items-end justify-between gap-3 pb-3.5 border-b border-[#593E2B]/18">
          <div>
            <p className="font-serif-tc text-[11px] tracking-[0.24em] text-[#3B5B47]">
              卷壹 · 舊裁縫機茶桌上的手作時光
            </p>
            <h4 className="font-serif-tc text-lg sm:text-xl font-bold text-[#352315] mt-0.5">
              壹、親手體驗三十九號北埔擂茶 DIY
            </h4>
          </div>
          <span className="px-3 py-1 bg-[#F2E9D6] border border-[#593E2B]/25 text-xs font-serif-tc font-medium text-[#2C4C3B] tabular-nums tracking-wider">
            {isPouring
              ? `熱水注缽沖泡中 ${Math.round(pourProgress)}%`
              : isBrewed
                ? '茶湯已成・慢品清香'
                : grindComplete
                  ? '研磨完成・請點陶壺沖熱水'
                  : hasAnyIngredient
                    ? `已入 ${addedIngredients.length} 料・細磨 ${Math.round(grindProgress)}%`
                    : '自由投入喜愛茶料'}
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          {/* 左側：淡彩水墨北埔茶席・互動陶瓷擂缽與木製擂棒畫布 */}
          <div className="lg:col-span-6 flex flex-col items-center">
            {/* 文藝淡彩茶席畫幅框 */}
            <div className="relative w-full max-w-[330px] sm:max-w-[356px] aspect-square overflow-hidden border border-[#4A5652]/25 bg-[#F6F2E8] shadow-[0_18px_38px_-20px_rgba(44,51,50,0.34)] flex items-center justify-center p-4">
              {/* 手繪水彩茶席底圖（微裁邊滿版呈現水墨茶枝與竹席） */}
              <img
                src={ASSETS.leichaTeaMat}
                alt=""
                aria-hidden="true"
                className="absolute inset-0 w-full h-full object-cover scale-[1.13] pointer-events-none select-none opacity-95"
              />

              {/* 細緻雙線茶席畫幅內框 */}
              <div
                aria-hidden="true"
                className="absolute inset-2.5 border border-[#4A5652]/18 pointer-events-none"
              />

              {/* 右上角直式文藝落款與硃砂小印 */}
              <div
                aria-hidden="true"
                className="absolute top-4 right-4 z-10 flex flex-col items-center gap-1.5 pointer-events-none select-none"
              >
                <span
                  className="font-serif-tc text-[11px] tracking-[0.26em] text-[#45564E]/85 leading-none"
                  style={{ writingMode: 'vertical-rl' }}
                >
                  北埔茶席・慢磨清香
                </span>
                <span className="w-4 h-4 border border-[#A34232]/75 text-[#A34232] bg-[#F7F3EA]/70 font-serif-tc text-[9px] font-bold flex items-center justify-center leading-none">
                  茶
                </span>
              </div>

              {/* 研磨達 100% 後，於畫幅顯眼上方位置浮現「加入熱水」陶壺互動圖示 */}
              {grindComplete && !isBrewed && !isPouring && (
                <button
                  type="button"
                  onClick={handleBrewTea}
                  aria-label="點擊陶壺加入熱水沖泡擂茶"
                  className="group absolute top-4 left-1/2 -translate-x-1/2 z-30 flex items-center gap-2.5 pl-2.5 pr-4 py-2 bg-[#FAF5E8]/96 hover:bg-[#FFFDF8] border-2 border-[#A34232] shadow-[0_12px_26px_-6px_rgba(163,66,50,0.45)] cursor-pointer transition-all hover:scale-[1.03] active:scale-[0.98]"
                >
                  <span className="relative w-12 h-12 rounded-full bg-[#F4E6D0] border border-[#A34232]/40 flex items-center justify-center shrink-0 overflow-hidden">
                    <img
                      src={ASSETS.leichaKettleInk}
                      alt="古樸手拉坯熱水陶壺"
                      referrerPolicy="no-referrer"
                      draggable={false}
                      className="w-11 h-11 object-contain group-hover:-rotate-12 transition-transform duration-300"
                    />
                  </span>
                  <span className="text-left">
                    <span className="flex items-center gap-1 font-serif-tc text-sm font-black text-[#A34232] tracking-[0.14em] whitespace-nowrap">
                      <Droplets className="w-3.5 h-3.5 animate-bounce shrink-0" />
                      加入熱水沖泡
                    </span>
                    <span className="block font-serif-tc text-[10.5px] text-[#5B4534] tracking-wider whitespace-nowrap mt-0.5">
                      點擊陶壺・注水成湯
                    </span>
                  </span>
                </button>
              )}

              {/* 左下角茶席階段微註記 */}
              <div
                aria-hidden="true"
                className="absolute bottom-3.5 left-4 z-10 pointer-events-none select-none"
              >
                <span className="font-serif-tc text-[10px] tracking-[0.18em] text-[#55615B] bg-[#F6F2E8]/75 px-1.5 py-0.5">
                  {teaCaptionWhisper}
                </span>
              </div>

              {/* 中央可互動陶瓷擂缽畫布 */}
              <div
                ref={mortarRef}
                onPointerDown={(e) => {
                  if (hasAnyIngredient && !grindComplete) {
                    isDraggingRef.current = true;
                    lastAngleRef.current = null;
                    e.currentTarget.setPointerCapture(e.pointerId);
                  }
                }}
                onPointerMove={handleMortarPointerMove}
                onPointerUp={() => {
                  isDraggingRef.current = false;
                  lastAngleRef.current = null;
                }}
                onPointerCancel={() => {
                  isDraggingRef.current = false;
                  lastAngleRef.current = null;
                }}
                className={`relative z-10 w-[82%] h-[82%] flex items-center justify-center select-none touch-none rounded-full transition-all duration-300 ${
                  hasAnyIngredient && !grindComplete
                    ? 'cursor-grab active:cursor-grabbing ring-1 ring-[#4A6352]/40 ring-offset-4 ring-offset-transparent'
                    : ''
                }`}
                title={
                  hasAnyIngredient && !grindComplete
                    ? '按住並在擂缽上順時針畫圓研磨'
                    : '北埔手拉坯陶瓷擂缽'
                }
              >
                <svg
                  viewBox="0 0 280 280"
                  className="w-full h-full overflow-visible"
                  aria-label="台灣懷舊水墨淡彩北埔手拉坯陶瓷擂缽與番石榴木擂棒"
                >
                  <defs>
                    {/* 手繪水彩紙墨微暈濾鏡（供茶膏暈染使用） */}
                    <filter id="teaWatercolorEdge" x="-12%" y="-12%" width="124%" height="124%">
                      <feTurbulence
                        type="fractalNoise"
                        baseFrequency="0.042"
                        numOctaves="3"
                        seed="11"
                        result="noise"
                      />
                      <feDisplacementMap
                        in="SourceGraphic"
                        in2="noise"
                        scale="3.2"
                        xChannelSelector="R"
                        yChannelSelector="G"
                      />
                    </filter>

                    {/* 陶缽與番石榴木擂棒柔和淡墨投影濾鏡 */}
                    <filter id="inkDropShadow" x="-15%" y="-15%" width="130%" height="130%">
                      <feDropShadow dx="3" dy="6" stdDeviation="5" floodColor="#2B1C10" floodOpacity="0.28" />
                    </filter>
                    <filter id="pestleInkShadow" x="-20%" y="-20%" width="140%" height="140%">
                      <feDropShadow dx="4" dy="7" stdDeviation="4" floodColor="#2B1C10" floodOpacity="0.34" />
                    </filter>
                    <filter id="ingredientDropShadow" x="-15%" y="-15%" width="130%" height="130%">
                      <feDropShadow dx="1.2" dy="2.2" stdDeviation="1.8" floodColor="#2A1B0E" floodOpacity="0.32" />
                    </filter>
                    <filter id="pasteDepthShadow" x="-15%" y="-15%" width="130%" height="130%">
                      <feDropShadow dx="0" dy="2.5" stdDeviation="3.2" floodColor="#1E2C18" floodOpacity="0.32" />
                    </filter>

                    {/* 陶缽座落於水彩竹席的溫潤水墨投影 */}
                    <radialGradient id="mortarDropShadow" cx="50%" cy="50%" r="50%">
                      <stop offset="56%" stopColor="#2B1E14" stopOpacity="0.3" />
                      <stop offset="80%" stopColor="#4A3828" stopOpacity="0.12" />
                      <stop offset="100%" stopColor="#4A3828" stopOpacity="0" />
                    </radialGradient>

                    {/* 研磨茶膏：由橄欖初研轉為溫潤出油的北埔翠玉茶膏 */}
                    <radialGradient id="teaPasteEarly" cx="46%" cy="44%" r="54%">
                      <stop offset="0%" stopColor="#7C834E" stopOpacity="0.9" />
                      <stop offset="62%" stopColor="#5F673B" stopOpacity="0.74" />
                      <stop offset="100%" stopColor="#4F5531" stopOpacity="0.12" />
                    </radialGradient>
                    <radialGradient id="teaPasteRich" cx="44%" cy="42%" r="56%">
                      <stop offset="0%" stopColor="#658852" stopOpacity="0.95" />
                      <stop offset="55%" stopColor="#49693E" stopOpacity="0.88" />
                      <stop offset="86%" stopColor="#3B5532" stopOpacity="0.52" />
                      <stop offset="100%" stopColor="#32482B" stopOpacity="0.1" />
                    </radialGradient>

                    {/* 滾燙熱水水柱淡彩漸層與水暈 */}
                    <linearGradient id="hotWaterStream" x1="0%" y1="0%" x2="0%" y2="100%">
                      <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.96" />
                      <stop offset="55%" stopColor="#E6F3EE" stopOpacity="0.88" />
                      <stop offset="100%" stopColor="#C8E2D4" stopOpacity="0.72" />
                    </linearGradient>
                    <radialGradient id="teaBloomLiquid" cx="50%" cy="50%" r="52%">
                      <stop offset="0%" stopColor="#89B174" stopOpacity="0.94" />
                      <stop offset="52%" stopColor="#5D8751" stopOpacity="0.86" />
                      <stop offset="85%" stopColor="#456B3D" stopOpacity="0.62" />
                      <stop offset="100%" stopColor="#3B5B35" stopOpacity="0.12" />
                    </radialGradient>

                    {/* 擂缽內凹素燒盆口裁切遮罩，讓茶料與茶膏自然貼合陶缽內壁 */}
                    <clipPath id="mortarInnerClip">
                      <circle cx="140" cy="140" r="88" />
                    </clipPath>
                  </defs>

                  {/* 陶缽與缽內茶料／茶湯群組（注水時微向下退景，讓等比例大陶壺與水柱完整入畫） */}
                  <g
                    className="transition-transform duration-500 ease-out"
                    style={{
                      transform: isPouring
                        ? 'translate(0px, 26px) scale(0.9)'
                        : 'translate(0px, 0px) scale(1)',
                      transformOrigin: '140px 140px',
                    }}
                  >
                    {/* 陶缽底部溫潤淡墨投影 */}
                    <ellipse cx="144" cy="149" rx="122" ry="118" fill="url(#mortarDropShadow)" />

                    {/* 底層一：台灣懷舊工筆水墨・手拉坯窯變陶瓷擂缽（未沖泡或研磨階段） */}
                    <image
                      href={ASSETS.leichaMortarInk}
                      x="12"
                      y="12"
                      width="256"
                      height="256"
                      preserveAspectRatio="xMidYMid meet"
                      filter="url(#inkDropShadow)"
                      style={{
                        opacity: isBrewed
                          ? 0
                          : isPouring
                            ? Math.max(0, 1 - Math.max(0, pourProgress - 35) / 60)
                            : 1,
                      }}
                      className="transition-opacity duration-300"
                    />

                    {/* 底層二：沖泡中漸顯至完成・台灣懷舊工筆水墨翠玉擂茶湯與金黃玄米米香 */}
                    <image
                      href={ASSETS.leichaBrewedInk}
                      x="12"
                      y="12"
                      width="256"
                      height="256"
                      preserveAspectRatio="xMidYMid meet"
                      filter="url(#inkDropShadow)"
                      style={{
                        opacity: isBrewed
                          ? 1
                          : isPouring
                            ? Math.min(1, Math.max(0, (pourProgress - 22) / 74))
                            : 0,
                      }}
                      className={`transition-opacity duration-300 ${
                        !isBrewed && !isPouring ? 'pointer-events-none' : ''
                      }`}
                    />

                    {/* 研磨動態引導淡墨虛線圓環（投入任一茶料待磨時顯現） */}
                    {hasAnyIngredient && !grindComplete && !isBrewed && (
                      <circle
                        cx="140"
                        cy="140"
                        r="55"
                        fill="none"
                        stroke="#395340"
                        strokeWidth="1.25"
                        strokeDasharray="4 6"
                        opacity="0.52"
                      />
                    )}

                    {/* 缽內高擬真台灣工筆水墨食材與漸進細磨出油茶膏（貼合真實手拉坯擂缽內壁溝紋） */}
                    {!isBrewed && (
                      <g clipPath="url(#mortarInnerClip)">
                        {/* 漸進細磨茶膏層：隨研磨進度從中心暈開、旋出油亮翠綠茶膏與黑芝麻花生細末 */}
                        {grindProgress > 3 && (
                          <g
                            style={{
                              transform: `translate(140px, 140px) scale(${0.44 + grindProgress * 0.0054}) rotate(${pestleAngle * 0.16}deg) translate(-140px, -140px)`,
                              opacity: Math.min(0.98, 0.2 + grindProgress * 0.0082),
                              transition: 'opacity 180ms ease-out',
                            }}
                          >
                            {/* 底部微暈潤澤茶油底影 */}
                            <circle
                              cx="140"
                              cy="140"
                              r="78"
                              fill="url(#teaPasteRich)"
                              filter="url(#teaWatercolorEdge)"
                              opacity={Math.min(0.55, grindProgress / 160)}
                            />
                            {/* 高擬真手繪水墨細磨翠綠茶膏（含漩渦紋理、油脂反光與芝麻花生碎粒） */}
                            <image
                              href={ASSETS.leichaGroundPaste}
                              x="56"
                              y="56"
                              width="168"
                              height="168"
                              preserveAspectRatio="xMidYMid meet"
                              filter="url(#pasteDepthShadow)"
                            />
                          </g>
                        )}

                        {/* 1. 高擬真乾燥綠茶葉與嫩葉芽（隨研磨逐漸壓碎融入茶膏） */}
                        {addedIngredients.includes('tea') && (
                          <g
                            style={{
                              opacity: Math.max(0, 1 - grindProgress / 86),
                              transform: `translate(122px, 120px) scale(${Math.max(0.72, 1 - grindProgress * 0.0028)}) translate(-122px, -120px)`,
                            }}
                          >
                            <image
                              href={ASSETS.leichaIngTeaLeaves}
                              x="58"
                              y="58"
                              width="126"
                              height="126"
                              preserveAspectRatio="xMidYMid meet"
                              filter="url(#ingredientDropShadow)"
                            />
                          </g>
                        )}

                        {/* 2. 高擬真客家綜合五穀（玄米糙米、綠豆、蕎麥仁、南瓜籽、燕麥） */}
                        {addedIngredients.includes('grains') && (
                          <g
                            style={{
                              opacity: Math.max(0, 1 - grindProgress / 88),
                              transform: `translate(158px, 122px) scale(${Math.max(0.74, 1 - grindProgress * 0.0026)}) translate(-158px, -122px)`,
                            }}
                          >
                            <image
                              href={ASSETS.leichaIngGrains}
                              x="100"
                              y="64"
                              width="116"
                              height="116"
                              preserveAspectRatio="xMidYMid meet"
                              filter="url(#ingredientDropShadow)"
                            />
                          </g>
                        )}

                        {/* 3. 高擬真去皮烘焙北埔花生仁（飽滿焦香原顆與對半仁） */}
                        {addedIngredients.includes('peanut') && (
                          <g
                            style={{
                              opacity: Math.max(0, 1 - grindProgress / 84),
                              transform: `translate(124px, 160px) scale(${Math.max(0.72, 1 - grindProgress * 0.0028)}) translate(-124px, -160px)`,
                            }}
                          >
                            <image
                              href={ASSETS.leichaIngPeanuts}
                              x="66"
                              y="102"
                              width="114"
                              height="114"
                              preserveAspectRatio="xMidYMid meet"
                              filter="url(#ingredientDropShadow)"
                            />
                          </g>
                        )}

                        {/* 4. 高擬真烘焙黑白芝麻粒（飽滿油亮水滴籽粒，自然灑落於缽心茶料之上） */}
                        {addedIngredients.includes('sesame') && (
                          <g
                            style={{
                              opacity: Math.max(0, 1 - grindProgress / 92),
                              transform: `translate(152px, 152px) scale(${Math.max(0.76, 1 - grindProgress * 0.0024)}) translate(-152px, -152px)`,
                            }}
                          >
                            <image
                              href={ASSETS.leichaIngSesame}
                              x="94"
                              y="94"
                              width="116"
                              height="116"
                              preserveAspectRatio="xMidYMid meet"
                              filter="url(#ingredientDropShadow)"
                            />
                          </g>
                        )}

                        {/* 研磨中後段仍可見微微點綴於翠膏表面的細碎芝麻與花生微粒 */}
                        {grindProgress > 32 && (
                          <g opacity={Math.min(0.42, (grindProgress - 32) / 140)}>
                            <image
                              href={ASSETS.leichaIngSesame}
                              x="96"
                              y="96"
                              width="88"
                              height="88"
                              preserveAspectRatio="xMidYMid meet"
                              style={{ mixBlendMode: 'multiply' }}
                            />
                          </g>
                        )}
                      </g>
                    )}

                    {/* 注水時缽內隨熱水綻放暈開的翠玉茶湯波紋與水花 */}
                    {isPouring && (
                      <g clipPath="url(#mortarInnerClip)" className="pointer-events-none">
                        <circle
                          cx="134"
                          cy="142"
                          r={18 + pourProgress * 0.74}
                          fill="url(#teaBloomLiquid)"
                          filter="url(#teaWatercolorEdge)"
                          opacity={Math.min(0.88, 0.25 + pourProgress * 0.008)}
                        />
                        {/* 熱水落點擴散的雙層同心水波漣漪 */}
                        <ellipse
                          cx="132"
                          cy="144"
                          rx="28"
                          ry="24"
                          fill="none"
                          stroke="#F4FAF2"
                          strokeWidth="2.3"
                          className="animate-tea-ripple"
                        />
                        <ellipse
                          cx="132"
                          cy="144"
                          rx="19"
                          ry="16"
                          fill="none"
                          stroke="#DDF0DC"
                          strokeWidth="1.8"
                          className="animate-tea-ripple"
                          style={{ animationDelay: '0.45s' }}
                        />
                        {/* 落水處雪白水花與氣泡點 */}
                        <ellipse
                          cx="132"
                          cy="144"
                          rx="10"
                          ry="6"
                          fill="#FFFFFF"
                          opacity="0.76"
                        />
                        <circle cx="122" cy="138" r="2.2" fill="#F8FCF6" opacity="0.84" />
                        <circle cx="142" cy="141" r="2" fill="#F8FCF6" opacity="0.78" />
                        <circle cx="136" cy="152" r="1.8" fill="#E6F4E4" opacity="0.8" />
                      </g>
                    )}

                    {/* 台灣懷舊工筆水墨・番石榴木手工擂棒（未沖水時顯示並隨研磨繞圈細磨） */}
                    {!isBrewed && !isPouring && (
                      <g
                        transform={`translate(${140 + pestleX}, ${140 + pestleY}) rotate(${pestleX * 0.2})`}
                        className="transition-transform duration-75"
                      >
                        {/* 擂棒底部落於陶缽刻紋的柔和淡墨投影 */}
                        <ellipse cx="6" cy="6" rx="15" ry="9" fill="rgba(40,26,15,0.28)" />
                        <image
                          href={ASSETS.leichaPestleInk}
                          x="-19"
                          y="-130"
                          width="136"
                          height="147"
                          preserveAspectRatio="xMidYMid meet"
                          filter="url(#pestleInkShadow)"
                        />
                      </g>
                    )}
                  </g>

                  {/* 加入熱水前景層：符合真實比例的手拉坯提樑大陶壺與滾燙弧形水柱 */}
                  {isPouring && (
                    <g className="pointer-events-none">
                      {/* 壺嘴傾瀉而下的滾燙熱水弧形水柱（從大壺口 (125,125) 注入退景後缽心 (132,168)） */}
                      <g
                        opacity={
                          pourProgress < 8
                            ? pourProgress / 8
                            : pourProgress > 90
                              ? (100 - pourProgress) / 10
                              : 1
                        }
                      >
                        {/* 溫潤熱氣水霧外光 */}
                        <path
                          d="M125 125 Q123 145 132 168"
                          fill="none"
                          stroke="#FFFFFF"
                          strokeWidth="11.5"
                          strokeLinecap="round"
                          opacity="0.36"
                        />
                        {/* 清澈主水柱 */}
                        <path
                          d="M125 125 Q123 145 132 168"
                          fill="none"
                          stroke="url(#hotWaterStream)"
                          strokeWidth="6.4"
                          strokeLinecap="round"
                        />
                        {/* 流動水絲高光 */}
                        <path
                          d="M125 125 Q123 145 132 168"
                          fill="none"
                          stroke="#FFFFFF"
                          strokeWidth="2.5"
                          strokeLinecap="round"
                          strokeDasharray="10 9"
                          className="animate-water-stream"
                          opacity="0.95"
                        />
                        {/* 飛濺小水珠 */}
                        <circle cx="126" cy="159" r="1.8" fill="#FFFFFF" opacity="0.86" />
                        <circle cx="139" cy="158" r="1.5" fill="#FFFFFF" opacity="0.78" />
                      </g>

                      {/* 等比例手繪台灣工筆水墨・北埔窯燒手拉坯提樑陶壺（寬 192、高 214，以壺嘴 (125,125) 為支點傾注） */}
                      <g
                        transform={`rotate(${pourProgress < 10 ? -5 - pourProgress * 0.7 : pourProgress > 90 ? -12 + (pourProgress - 90) * 0.7 : -12} 125 125)`}
                        style={{
                          opacity:
                            pourProgress < 8
                              ? pourProgress / 8
                              : pourProgress > 92
                                ? (100 - pourProgress) / 8
                                : 1,
                        }}
                      >
                        <image
                          href={ASSETS.leichaKettleInk}
                          x="116"
                          y="-32"
                          width="192"
                          height="214"
                          preserveAspectRatio="xMidYMid meet"
                          filter="url(#pestleInkShadow)"
                        />
                      </g>
                    </g>
                  )}
                </svg>

                {/* 沖泡熱水時與完成後的淡墨嫋嫋茶煙 */}
                {(isBrewed || (isPouring && pourProgress > 12)) && (
                  <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
                    <svg className="w-36 h-36 -mt-20" viewBox="0 0 120 120" fill="none">
                      <path
                        className="animate-steam"
                        d="M40 96 C32 76, 46 58, 38 38 C32 24, 42 14, 38 6"
                        stroke="#F7F3EA"
                        strokeWidth="2.8"
                        strokeLinecap="round"
                        opacity="0.88"
                      />
                      <path
                        className="animate-steam"
                        style={{ animationDelay: '0.7s' }}
                        d="M62 100 C70 78, 54 60, 64 38 C70 24, 60 14, 64 8"
                        stroke="#E7EFE0"
                        strokeWidth="2.2"
                        strokeLinecap="round"
                        opacity="0.78"
                      />
                      <path
                        className="animate-steam"
                        style={{ animationDelay: '1.35s' }}
                        d="M82 94 C76 76, 88 58, 80 42 C76 30, 84 20, 80 14"
                        stroke="#F7F3EA"
                        strokeWidth="1.9"
                        strokeLinecap="round"
                        opacity="0.68"
                      />
                    </svg>
                  </div>
                )}
              </div>
            </div>

            {/* 典雅四階段茶席進度條與操作按鈕 */}
            <div className="mt-4 w-full max-w-[330px] sm:max-w-[356px] space-y-3">
              {/* 細線淡墨四步進度 */}
              <div className="space-y-1.5">
                <div className="relative h-[3px] bg-[#4A5652]/15 overflow-hidden">
                  <div
                    className="h-full bg-[#4A6352] transition-all duration-200"
                    style={{
                      width: `${isBrewed ? 100 : hasAnyIngredient ? 25 + grindProgress * 0.75 : 0}%`,
                    }}
                  />
                </div>
                <div className="flex items-center justify-between text-[11px] font-serif-tc tracking-widest">
                  {['投料', '研末', '成膏', '沖韻'].map((label, idx) => {
                    const active = idx <= ritualStageIndex;
                    return (
                      <span
                        key={label}
                        className={
                          active
                            ? 'text-[#395142] font-bold'
                            : 'text-[#6A746F]/65'
                        }
                      >
                        {label}
                      </span>
                    );
                  })}
                </div>
              </div>

              {hasAnyIngredient && !grindComplete && (
                <div className="flex flex-col items-center gap-2 pt-0.5">
                  <p className="text-xs font-serif-tc text-[#58605C] text-center tracking-wide">
                    於陶缽上按住順時針畫圓，或輕點下方慢磨（仍可續加其他茶料）
                  </p>
                  <button
                    type="button"
                    onClick={handleClickGrind}
                    className="inline-flex items-center gap-2 px-5 py-2 bg-[#4A6352] hover:bg-[#3A5041] text-[#F7F3EA] text-xs font-serif-tc font-bold tracking-[0.16em] border border-[#2C3E32]/30 shadow-xs cursor-pointer transition-colors"
                  >
                    <RotateCw className="w-3.5 h-3.5" />
                    順時針慢磨一下（{Math.round(grindProgress)}%）
                  </button>
                </div>
              )}

              {grindComplete && !isBrewed && !isPouring && (
                <p className="text-xs font-serif-tc font-bold text-[#A34232] text-center tracking-wider py-1">
                  茶膏已研妥，請點擊上方陶壺圖示加入熱水沖泡！
                </p>
              )}

              {isPouring && (
                <div className="w-full py-2.5 bg-[#355240] text-[#F7F3EA] font-serif-tc font-bold text-sm tracking-[0.18em] border border-[#243B2E]/40 flex items-center justify-center gap-2">
                  <Droplets className="w-4 h-4 animate-bounce text-[#DCEEE3]" />
                  滾燙山泉注缽中⋯（{Math.round(pourProgress)}%）
                </div>
              )}

              {isBrewed && !isPouring && (
                <button
                  type="button"
                  onClick={handleBrewTea}
                  className="w-full py-2 bg-[#F2E9D6] hover:bg-[#E7DAC0] text-[#352315] font-serif-tc font-bold text-xs tracking-[0.18em] border border-[#593E2B]/32 flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
                >
                  <Droplets className="w-3.5 h-3.5 text-[#A34232]" />
                  再沖一次熱水・重溫注茶畫面
                </button>
              )}
            </div>
          </div>

          {/* 右側：三十九號茶舖四味料箋、器物典故與茶席札記 */}
          <div className="lg:col-span-6 space-y-4">
            <div className="flex items-baseline justify-between gap-2">
              <p className="font-serif-tc text-xs tracking-[0.18em] text-[#4E3B2B] font-semibold">
                茶舖料箋・自由點選喜愛茶料入缽（不限幾種）
              </p>
              <span className="text-[11px] font-serif-tc text-[#7A644E]">
                加入任一味即可開始研磨
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3">
              {LEICHA_INGREDIENTS.map((item, idx) => {
                const added = addedIngredients.includes(item.id);
                const thumbSrc = ingredientThumbs[item.id];
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() =>
                      handleAddIngredient(item.id, item.name, item.description)
                    }
                    className={`relative p-3 text-left border transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#254436] ${
                      added
                        ? 'border-[#2C4C3B] bg-[#2C4C3B]/8 shadow-xs'
                        : 'border-[#593E2B]/30 bg-[#FCF8EE] hover:bg-[#F1E6D0] hover:border-[#593E2B]/55'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      {thumbSrc && (
                        <div className="w-11 h-11 shrink-0 rounded-full bg-[#F3E9D4] border border-[#593E2B]/20 flex items-center justify-center p-1 overflow-hidden">
                          <img
                            src={thumbSrc}
                            alt={item.name}
                            referrerPolicy="no-referrer"
                            draggable={false}
                            className="w-full h-full object-contain drop-shadow-[0_1px_2px_rgba(45,28,14,0.28)]"
                          />
                        </div>
                      )}
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-1.5">
                          <div className="flex items-center gap-1.5 min-w-0">
                            <span className="font-serif-tc text-[10px] tracking-widest text-[#8C6D4F] shrink-0">
                              {ingredientLabels[idx] || `料${idx + 1}`}
                            </span>
                            <span className="font-serif-tc font-bold text-sm text-[#2F2116] truncate">
                              {item.name}
                            </span>
                          </div>
                          {added && (
                            <span className="px-1.5 py-0.5 border border-[#A34232]/75 text-[#A34232] bg-[#FAF4E8] font-serif-tc text-[10px] font-bold leading-none shrink-0">
                              已入缽
                            </span>
                          )}
                        </div>
                        <p className="text-[11px] text-[#66503C] mt-1 leading-snug">
                          {added ? '已入陶缽研磨（再點讀風物誌）' : item.subtitle}
                        </p>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* 三十九號茶舖器物與空間典故快速鍵 */}
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => {
                  soundEngine.playPageTurn();
                  setActiveToolInfo(
                    '【自家窯燒手拉坯擂缽】三十九號店內成排陳列的手拉坯陶缽出自自家陶藝工坊，內壁刻滿放射狀細溝紋，讓茶葉與堅果在慢磨間均勻細化出油。'
                  );
                }}
                className="px-3 py-1.5 text-xs font-serif-tc border border-[#593E2B]/32 bg-[#F4EAD5] hover:bg-[#E9DBBF] text-[#352315] cursor-pointer transition-colors"
              >
                器物誌：手拉坯擂缽
              </button>
              <button
                type="button"
                onClick={() => {
                  soundEngine.playPageTurn();
                  setActiveToolInfo(
                    '【番石榴木擂棒】選用木質細密耐用的番石榴木或油茶樹枝裁製，越常使用越顯溫潤光澤，握在掌心順時針慢磨最能感受北埔的靜謐節奏。'
                  );
                }}
                className="px-3 py-1.5 text-xs font-serif-tc border border-[#593E2B]/32 bg-[#F4EAD5] hover:bg-[#E9DBBF] text-[#352315] cursor-pointer transition-colors"
              >
                器物誌：番石榴木擂棒
              </button>
              <button
                type="button"
                onClick={() => {
                  soundEngine.playPageTurn();
                  setActiveToolInfo(
                    '【廟前街 39 號老件風情】自 1997 年「北埔小鎮藝舖」起家，門口的山西鐵飾老木門、以舊式裁縫機腳改製的茶桌，讓每回捧碗喝茶都像翻開一頁台灣老時光。'
                  );
                }}
                className="px-3 py-1.5 text-xs font-serif-tc border border-[#593E2B]/32 bg-[#F4EAD5] hover:bg-[#E9DBBF] text-[#352315] cursor-pointer transition-colors"
              >
                茶舖誌：三十九號老件
              </button>
            </div>

            {/* 茶席札記對話框 */}
            <div className="relative p-4 bg-[#F3E9D4] border border-[#593E2B]/25 border-l-[3px] border-l-[#2C4C3B] text-sm text-[#352315] leading-relaxed font-serif-tc">
              <span className="block text-[10px] tracking-[0.24em] text-[#2C4C3B] font-bold mb-1">
                茶席札記
              </span>
              {activeToolInfo}
            </div>

            {/* 沖泡完成後展開：三十九號創始店茶單品飲札記 */}
            {isBrewed && (
              <div className="p-4 bg-[#243B2E] text-[#F5ECD9] border border-[#A68A5B]/55 space-y-2 animate-page-enter">
                <div className="flex items-center justify-between gap-2 border-b border-[#A68A5B]/35 pb-2">
                  <span className="font-serif-tc text-xs tracking-[0.24em] text-[#E6D3AE] font-bold">
                    三十九號茶單・今日品飲
                  </span>
                  <span className="font-serif-tc text-[10px] tracking-[0.2em] text-[#C8B288]">
                    廟前街 39 號
                  </span>
                </div>
                <p className="font-serif-tc text-xs sm:text-sm text-[#FAF5E8] leading-relaxed">
                  翠綠熱擂茶已沖開，撒入脆口玄米米香，佐以微甜Ｑ軟的客家麻糬與茶點——若盛夏造訪北埔老街，店裡也首創冰涼綿密的「漂浮擂茶」與溫潤「拿鐵擂茶」，等你親臨慢品。
                </p>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* 互動二：精緻文藝感・老北埔特色龍瑛宗色彩文學杯墊 */}
      <section className="xuan-paper archive-frame border border-[#593E2B]/32 p-5 sm:p-7 space-y-6 bg-[#FAF5E9]">
        <div className="flex flex-wrap items-end justify-between gap-3 pb-3.5 border-b border-[#593E2B]/20">
          <div>
            <p className="text-[11px] tracking-[0.24em] text-[#3B5B47] font-serif-tc">
              卷貳 · 北埔小鎮藝舖茶席 × 龍瑛宗筆下色譜
            </p>
            <h4 className="font-serif-tc text-lg sm:text-xl font-bold text-[#2C3332] mt-0.5">
              貳、訂製你的專屬文學杯墊（茶席紀念小物）
            </h4>
            <p className="text-xs text-[#58605C] mt-1 leading-relaxed">
              端起三十九號的熱擂茶碗，挑選一句龍瑛宗文本優美詞語、配搭他筆下曾書寫的六款原色底紙，並題上你的專屬落款。
            </p>
          </div>
          <span className="hidden sm:inline-block font-serif-tc text-[11px] tracking-[0.2em] text-[#8E4B2E] border border-[#593E2B]/25 bg-[#F4EAD5] px-2.5 py-1">
            古厝花窗 × 燕尾屋脊壓紋
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          {/* 左側：選項與客製名字輸入 */}
          <div className="lg:col-span-6 space-y-5">
            {/* 詞語五選一 */}
            <div>
              <p className="text-xs font-serif-tc font-semibold text-[#395142] tracking-wider mb-2">
                1. 挑選填入杯墊的龍瑛宗文本優美詞語（五選一）
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {COASTER_PHRASES.map((item, idx) => {
                  const active = item.id === selectedPhrase.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        soundEngine.playWoodCarve();
                        onUpdateCoaster({ ...coasterState, phraseId: item.id });
                      }}
                      className={`p-3 text-left border transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A34232] ${
                        idx === 4 ? 'sm:col-span-2' : ''
                      } ${
                        active
                          ? 'border-[#A34232] bg-[#A34232]/8 shadow-xs'
                          : 'border-[#4A5652]/25 bg-[#F9F5EC] hover:bg-[#EFE9DC]'
                      }`}
                    >
                      <div className="flex items-baseline justify-between gap-2">
                        <p className="font-serif-tc font-bold text-sm sm:text-base text-[#2C3332] tracking-wider">
                          「{item.phrase}」
                        </p>
                        <span className="text-[11px] text-[#A34232] font-serif-tc shrink-0">
                          {item.slotLabel}
                        </span>
                      </div>
                      <p className="text-[11px] text-[#58605C] mt-1 leading-snug">
                        {item.moodNote}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 龍瑛宗筆下的六種原名色彩（六選一） */}
            <div>
              <div className="flex flex-wrap items-baseline justify-between gap-2 mb-2">
                <p className="text-xs font-serif-tc font-semibold text-[#395142] tracking-wider">
                  2. 挑選龍瑛宗筆下的六種色彩底紙
                </p>
                <span className="text-[11px] text-[#58605C]">
                  皆取自龍瑛宗作品原用色名
                </span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {COASTER_THEMES.map((theme) => {
                  const active = theme.id === selectedTheme.id;
                  return (
                    <button
                      key={theme.id}
                      type="button"
                      onClick={() => {
                        soundEngine.playWoodCarve();
                        onUpdateCoaster({ ...coasterState, themeId: theme.id });
                      }}
                      className={`px-3 py-2.5 text-left border transition-all cursor-pointer flex items-center gap-2.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A34232] ${
                        active
                          ? 'border-[#A34232] bg-[#2C3332] text-[#F7F3EA] shadow-xs'
                          : 'border-[#4A5652]/28 bg-[#F9F5EC] text-[#2C3332] hover:bg-[#EFE9DC]'
                      }`}
                    >
                      <span
                        className="w-4 h-4 rounded-full shrink-0 border border-black/20 shadow-inner"
                        style={{ backgroundColor: theme.swatchHex }}
                      />
                      <span className="min-w-0">
                        <span className="block font-serif-tc font-bold text-xs tracking-widest leading-tight">
                          {theme.name}
                        </span>
                        <span
                          className={`block text-[10px] truncate mt-0.5 ${
                            active ? 'text-[#CFD7D3]' : 'text-[#66706C]'
                          }`}
                        >
                          {theme.workTitle}
                        </span>
                      </span>
                    </button>
                  );
                })}
              </div>
              <p className="text-[11px] text-[#55605B] mt-2 leading-relaxed font-serif-tc">
                色名出處（{selectedTheme.workTitle}）：{selectedTheme.colorExcerpt}
              </p>
            </div>

            {/* 客製專屬名字輸入 */}
            <div>
              <label
                htmlFor="coaster-custom-name"
                className="block text-xs font-serif-tc font-semibold text-[#395142] tracking-wider mb-2"
              >
                3. 客製你的專屬落款名字（最多 8 字）
              </label>
              <div className="relative">
                <Feather className="w-4 h-4 text-[#58605C] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="coaster-custom-name"
                  type="text"
                  maxLength={8}
                  value={coasterState.customName}
                  onChange={(e) =>
                    onUpdateCoaster({
                      ...coasterState,
                      customName: e.target.value,
                    })
                  }
                  placeholder="輸入你的名字，例如：林小嶼"
                  className="w-full pl-10 pr-4 py-2.5 bg-[#F9F5EC] border border-[#4A5652]/35 text-[#2C3332] text-sm font-serif-tc placeholder:text-[#58605C]/55 focus:outline-none focus:border-[#A34232] focus:ring-1 focus:ring-[#A34232]"
                />
              </div>
              <p className="text-[11px] text-[#58605C] mt-2 leading-relaxed">
                詞語原文摘句：{selectedPhrase.excerpt}（{selectedPhrase.workTitle}）
              </p>
            </div>
          </div>

          {/* 右側：台灣懷舊水墨淡彩・老北埔窯燒吸水陶墊實景即時預覽 */}
          <div className="lg:col-span-6 flex flex-col items-center">
            <CustomCoasterArtwork
              coasterState={coasterState}
              showTableBackdrop
              size="lg"
            />

            {/* 收藏專屬杯墊（收藏後可於頂部與最終完賽頁隨時欣賞自己的杯墊） */}
            <div className="mt-4 w-full max-w-[408px] flex flex-col items-center gap-2">
              <button
                type="button"
                onClick={handleCollectCoaster}
                className={`w-full py-2.5 px-5 font-serif-tc font-bold text-xs sm:text-sm tracking-[0.16em] inline-flex items-center justify-center gap-2 border transition-colors cursor-pointer ${
                  coasterState.confirmed
                    ? 'bg-[#2C5B44]/12 border-[#2C5B44]/50 text-[#234A37] hover:bg-[#2C5B44]/18'
                    : 'bg-[#FAF5E8] hover:bg-[#EFE4CE] border-[#2C5B44] text-[#234A37]'
                }`}
              >
                <BookmarkCheck className="w-4 h-4 shrink-0" />
                {coasterState.confirmed
                  ? '已收藏我的專屬杯墊（最終頁可重溫，修改將即時同步）'
                  : '收藏我的專屬杯墊（於旅程結尾展示）'}
              </button>
            </div>

            <div className="mt-5 flex flex-col items-center gap-2.5">
              <div className="flex flex-wrap items-center justify-center gap-4">
                <SealStamp
                  stationId={3}
                  char="茶"
                  label="第三版・北埔擂茶"
                  unlocked={isCompleted}
                  justStamped={justStamped}
                  size="sm"
                />
                <button
                  type="button"
                  disabled={!canStamp}
                  onClick={handleConfirmCoaster}
                  className={`px-6 py-3 font-serif-tc font-bold text-sm tracking-[0.18em] inline-flex items-center gap-2 shadow-sm transition-colors ${
                    canStamp
                      ? 'bg-[#1D8A5E] hover:bg-[#166E4B] text-[#F7F3EA] cursor-pointer'
                      : 'bg-[#D8D1C2] text-[#786A5B] border border-[#593E2B]/25 cursor-not-allowed'
                  }`}
                >
                  {canStamp ? (
                    <>
                      <CheckCircle2 className="w-4 h-4" />
                      {isCompleted ? '已套印・返回地圖' : '收藏杯墊並套印此版'}
                    </>
                  ) : (
                    <>
                      <Lock className="w-4 h-4" />
                      請先完成上方擂茶沖泡
                    </>
                  )}
                </button>
              </div>
              {!canStamp && (
                <p className="text-xs font-serif-tc text-[#8C3F2B] text-center">
                  請先完成上方「投入茶料（不限幾種）→ 研磨至 100% → 點上方陶壺加入熱水」步驟，泡成擂茶後即可蓋章解鎖下一站。
                </p>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
