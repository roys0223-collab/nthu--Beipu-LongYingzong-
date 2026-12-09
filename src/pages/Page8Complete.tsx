import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowUpRight,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Compass,
  GripHorizontal,
  Play,
  RotateCcw,
  RotateCw,
  X,
} from 'lucide-react';
import { ASSETS } from '../data/assets';
import { COASTER_PHRASES, COASTER_THEMES } from '../data/coasterPhrases';
import {
  CHARACTER_PROFILES,
  CharacterId,
  HAKKA_RICE_CAKES,
  STATIONS,
  StationId,
} from '../data/gameContent';
import { GameProgressState } from '../types';
import { CustomCoasterArtwork } from '../components/CustomCoasterArtwork';
import {
  LayeredStampArtwork,
  STAMP_LAYERS,
} from '../components/LayeredStampArtwork';
import { VintageFortuneSlipMini } from '../components/VintageFortuneSlipMini';
import { soundEngine } from '../utils/sound';

interface Page8CompleteProps {
  state: GameProgressState;
  onGoToRules: () => void;
  onGoToMap: () => void;
  onJumpToStation: (id: StationId) => void;
  onRestartGame: () => void;
  onOpenFortuneModal: () => void;
  onOpenCoasterModal: () => void;
}

const CHARACTER_PORTRAITS: Record<CharacterId, string> = {
  ruozhang: ASSETS.charRuozhang,
  ruoli: ASSETS.charRuoli,
  huangmu: ASSETS.charHuangmu,
  huangfu: ASSETS.charHuangfu,
  qiuying: ASSETS.charQiuying,
};

const ARCHIVE_HAKKA_STICKERS = [
  {
    id: 'caibao-white',
    title: '豬籠粄',
    hakkaTerm: '客家菜包',
    sub: '柚葉承托的掌心米香',
    seal: '香',
    image: ASSETS.stickerCaibao,
    tiltClass: '-rotate-1',
    category: '歲時米食',
    cultureNote:
      '客家人惜米愛物，將糯米與在來米磨漿製皮、包入蘿蔔絲與油蔥捏成竹籠狀，以青翠柚葉墊底蒸熟，是北埔老街最溫柔的日常滋味。',
    pairingHint: '推薦搭配：剛沖好的熱北埔擂茶或東方美人茶。',
  },
  {
    id: 'hongguiban',
    title: '紅龜粄',
    hakkaTerm: '紅粄・福龜',
    sub: '龜甲印紋的節慶祝願',
    seal: '福',
    image: ASSETS.stickerHongguiban,
    tiltClass: 'rotate-1',
    category: '喜慶祈福',
    cultureNote:
      '紅潤色澤象徵吉慶，細緻的木模龜甲紋代表長壽安康。每逢喜事、祭典或新丁滿月，家家戶戶炊起紅粄分送鄰里，傳遞濃厚的客庄人情。',
    pairingHint: '推薦品嚐：微溫時外皮柔糯、紅豆甜餡最為香醇。',
  },
  {
    id: 'shuiban',
    title: '傳統水粄',
    hakkaTerm: '碗粿・水粄',
    sub: '青花瓷碗裡的古早醇味',
    seal: '醇',
    image: ASSETS.stickerShuiban,
    tiltClass: '-rotate-1',
    category: '清晨早點',
    cultureNote:
      '以純在來米漿慢炊成形，凝出雪白滑嫩的碗心小酒窩，鋪滿爆香老菜脯、豆干丁與翠綠蔥花，是老一輩客庄人記憶裡樸實卻滿足的早餐。',
    pairingHint: '傳統吃法：佐一匙蒜蓉醬油，以小竹匙沿碗緣舀起。',
  },
  {
    id: 'persimmon',
    title: '北埔石柿餅',
    hakkaTerm: '九降風柿餅',
    sub: '秋風竹篩上的琥珀甜香',
    seal: '秋',
    image: ASSETS.stickerPersimmon,
    tiltClass: 'rotate-1',
    category: '風土曬製',
    cultureNote:
      '每年秋季新竹吹起乾燥涼爽的「九降風」，正是北埔曬製石柿餅的黃金時節。歷經削皮、日曬、炭烤與手工輕壓，凝結出霜白溫潤的天然蜜甜。',
    pairingHint: '時令風景：秋日走訪北埔聚落，曬柿場滿片金澄最為迷人。',
  },
  {
    id: 'xiaochao',
    title: '客家小炒',
    hakkaTerm: '炒肉・四炆四炒',
    sub: '惜物入菜的鹹香鑊氣',
    seal: '鑊',
    image: ASSETS.stickerStirfry,
    tiltClass: '-rotate-1',
    category: '辦桌經典',
    cultureNote:
      '源自祭祀後將三牲五花肉、乾魷魚與豆干切條同炒的惜食智慧，起鍋前灑入青蔥、芹菜與紅辣椒大火熗鍋，展現客家「鹹、香、肥」的下飯工藝。',
    pairingHint: '文化脈絡：與薑絲大腸、梅干扣肉並列經典客家「四炆四炒」。',
  },
  {
    id: 'ciba',
    title: '客家麻糬',
    hakkaTerm: '客語稱「粢粑」',
    sub: '沾滿花生芝麻的團圓軟糯',
    seal: '圓',
    image: ASSETS.stickerMochi,
    tiltClass: 'rotate-1',
    category: '款待點心',
    cultureNote:
      '客家麻糬在客語中稱為「粢粑」。早年客庄喜慶、新居落成或遠客來訪，總會端出一大盤熱騰騰的白麻糬，賓客以竹筷夾斷沾裹現磨花生糖粉與黑芝麻，愈黏愈顯情誼綿長。',
    pairingHint: '客庄禮俗：吃客家麻糬象徵「黏錢」與「團圓和氣」。',
  },
] as const;

const ARCHIVE_POSTCARDS = [
  {
    id: 'jiang-postcard',
    title: '姜阿新洋樓',
    editionTag: '手繪淡彩水墨 · 茶金洋樓篇',
    yearLine: '1946–1949 · 北埔縣定古蹟',
    image: ASSETS.postcardJiangHanddrawn,
    alt: '姜阿新洋樓手繪淡彩水墨明信片',
    postmarkTop: '新竹・北埔',
    postmarkBottom: '茶金洋樓誌',
    stampChar: '茶',
    greeting: '致 漫步北埔山城的旅人：',
    message:
      '午後薄霧輕拂寄棟紅瓦與洗石子車寄門廊，半圓浮雕眉窗內彷彿仍浮動著東方美人茶的蜜果香氣。歷經茶金興落與家族買回修復，這座典雅洋樓為北埔守住了最溫潤的時代微光。',
    signature: '龍瑛宗的時光解密檔案 · 典藏手繪版',
  },
  {
    id: 'jinguangfu-postcard',
    title: '金廣福公館',
    editionTag: '手繪淡彩水墨 · 道光開庄篇',
    yearLine: '1835 道光十五年 · 國定古蹟',
    image: ASSETS.postcardJinguangfuHanddrawn,
    alt: '金廣福公館手繪淡彩水墨明信片',
    postmarkTop: '新竹・北埔',
    postmarkBottom: '道光開庄誌',
    stampChar: '墾',
    greeting: '致 走讀百年老街的旅人：',
    message:
      '清道光十五年，「金、廣、福」三字寫下閩粵跨族群合股拓墾的起點。素樸黑瓦馬背山牆下、紅磚青石門廳與溪谷卵石前埕間，至今仍靜靜回盪著山城開庄百年的沉穩足音。',
    signature: '龍瑛宗的時光解密檔案 · 典藏手繪版',
  },
] as const;

const ARCHIVE_FILM_ROLL = [
  {
    id: 'roll-rainlane',
    frameNo: '01A',
    title: '北埔雨巷油紙傘',
    year: '1942',
    location: '新竹北埔・老街石板路',
    cameraSpec: 'Leica III · 50mm f/3.5',
    image: ASSETS.dengRollBeipuRain,
    note: '微雨細落的北埔老街，兩位客庄婦女撐著深色油紙傘步過濕潤石板路，木構亭仔腳映出淡雅山城水光。',
  },
  {
    id: 'roll-tamsui',
    frameNo: '02A',
    title: '淡水渡頭與觀音山',
    year: '1938',
    location: '台北淡水・河岸渡船頭',
    cameraSpec: 'Leica IIIa · 50mm f/2',
    image: ASSETS.dengRollTamsuiFerry,
    note: '經典寫實視角下的淡水河畔：木造舢舨輕泊岸邊，戴斗笠的渡口挑夫與晨霧中的觀音山構成從容詩意。',
  },
  {
    id: 'roll-tea',
    frameNo: '03A',
    title: '山城採茶婦女',
    year: '1951',
    location: '新竹北埔・丘陵茶園',
    cameraSpec: 'Leica IIIc · 35mm f/3.5',
    image: ASSETS.dengRollHakkaTea,
    note: '層巒雲霧間，頭戴花布斗笠、腰繫竹簍的客庄採茶婦女俯身摘採嫩芽，捕捉北埔茶鄉最動人的勞動身影。',
  },
  {
    id: 'roll-children',
    frameNo: '04A',
    title: '老宅院埕彈珠童趣',
    year: '1948',
    location: '新竹北埔・紅磚三合院',
    cameraSpec: 'Leica IIIc · 50mm f/2',
    image: ASSETS.dengRollCourtyardKids,
    note: '午後斜陽灑落紅磚老宅院埕，五名赤腳孩童蹲聚專注彈著玻璃珠，凝結戰後初期純真溫暖的人間情味。',
  },
] as const;

/** 精緻古銅細金回紋角飾（博物館書畫裝裱質感） */
const ArchivalCornerOrnament: React.FC<{ className?: string }> = ({
  className = '',
}) => (
  <svg
    aria-hidden="true"
    viewBox="0 0 36 36"
    fill="none"
    className={`w-7 h-7 sm:w-9 sm:h-9 text-[#9C7D4F]/65 pointer-events-none ${className}`}
  >
    <path
      d="M2 34V6C2 3.8 3.8 2 6 2H34"
      stroke="currentColor"
      strokeWidth="1.2"
    />
    <path
      d="M7 29V9C7 7.9 7.9 7 9 7H29"
      stroke="currentColor"
      strokeWidth="0.75"
      opacity="0.7"
    />
    <path
      d="M12 18V12H18"
      stroke="currentColor"
      strokeWidth="0.9"
      opacity="0.65"
    />
    <circle cx="7" cy="7" r="1.4" fill="currentColor" opacity="0.7" />
  </svg>
);

export const Page8Complete: React.FC<Page8CompleteProps> = ({
  state,
  onGoToRules,
  onGoToMap,
  onJumpToStation,
  onRestartGame,
  onOpenFortuneModal,
  onOpenCoasterModal,
}) => {
  const [visibleLayers, setVisibleLayers] = useState<StationId[]>([]);
  const [justStampedId, setJustStampedId] = useState<StationId | null>(null);
  const [characterModalOpen, setCharacterModalOpen] = useState<boolean>(false);
  const [riceCakeModalOpen, setRiceCakeModalOpen] = useState<boolean>(false);
  const [flippedStickerIds, setFlippedStickerIds] = useState<string[]>([]);
  const [postcardModalOpen, setPostcardModalOpen] = useState<boolean>(false);
  const [activePostcardIdx, setActivePostcardIdx] = useState<number>(0);
  const [postcardFlipped, setPostcardFlipped] = useState<boolean>(false);
  const [filmRollModalOpen, setFilmRollModalOpen] = useState<boolean>(false);
  const [activeFilmIdx, setActiveFilmIdx] = useState<number>(0);
  const [filmPullPct, setFilmPullPct] = useState<number>(28);
  const [isDraggingFilm, setIsDraggingFilm] = useState<boolean>(false);
  const filmDragRef = useRef<{
    active: boolean;
    startX: number;
    startPull: number;
    moved: boolean;
    lastTickBucket: number;
  }>({
    active: false,
    startX: 0,
    startPull: 28,
    moved: false,
    lastTickBucket: 1,
  });
  const timersRef = useRef<number[]>([]);

  const playStampSequence = (sequence: StationId[], initialDelayMs = 280) => {
    timersRef.current.forEach((t) => window.clearTimeout(t));
    timersRef.current = [];
    setVisibleLayers([]);
    setJustStampedId(null);

    sequence.forEach((stId, idx) => {
      const t = window.setTimeout(() => {
        soundEngine.playStampThud();
        setJustStampedId(stId);
        setVisibleLayers((prev) =>
          prev.includes(stId) ? prev : [...prev, stId]
        );
        if (idx === sequence.length - 1) {
          const chime = window.setTimeout(() => {
            soundEngine.playUnlockChime();
            setJustStampedId(null);
          }, 520);
          timersRef.current.push(chime);
        }
      }, initialDelayMs + idx * 480);
      timersRef.current.push(t);
    });
  };

  // 僅播放目前「已蓋過」的印章色版；未蓋滿全部六章前不預覽未獲得的色版
  useEffect(() => {
    const fullOrder: StationId[] = [2, 4, 5, 3, 1, 6];
    const earnedOrder = fullOrder.filter((id) =>
      state.completedStations.includes(id)
    );
    if (earnedOrder.length > 0) {
      playStampSequence(earnedOrder, 320);
    } else {
      setVisibleLayers([]);
    }
    return () => {
      timersRef.current.forEach((t) => window.clearTimeout(t));
      timersRef.current = [];
    };
  }, [state.completedStations]);

  const handleReplayStampPainting = () => {
    const fullOrder: StationId[] = [2, 4, 5, 3, 1, 6];
    const earnedOrder = fullOrder.filter((id) =>
      state.completedStations.includes(id)
    );
    if (earnedOrder.length === 0) {
      soundEngine.playWoodKnockWrong();
      return;
    }
    playStampSequence(earnedOrder, 280);
  };

  const charProfile = state.characterResult
    ? CHARACTER_PROFILES[state.characterResult]
    : null;
  const votedCake = state.votedRiceCakeId
    ? HAKKA_RICE_CAKES.find((c) => c.id === state.votedRiceCakeId)
    : state.completedStations.includes(4)
      ? HAKKA_RICE_CAKES[0]
      : null;
  const hasStickerSheet =
    state.completedStations.includes(4) || Boolean(state.votedRiceCakeId);
  const allStickersFlipped =
    flippedStickerIds.length >= ARCHIVE_HAKKA_STICKERS.length;
  const coasterPhrase =
    COASTER_PHRASES.find((p) => p.id === state.customCoaster.phraseId) ||
    COASTER_PHRASES[0];
  const coasterTheme =
    COASTER_THEMES.find((t) => t.id === state.customCoaster.themeId) ||
    COASTER_THEMES[0];

  const navigateOrMap = (id: StationId) => {
    if (id === 1 || state.completedStations.includes(1)) {
      onJumpToStation(id);
    } else {
      onGoToMap();
    }
  };

  const handleCardStation1 = () => {
    soundEngine.playPageTurn();
    if (charProfile) {
      setCharacterModalOpen(true);
    } else {
      navigateOrMap(1);
    }
  };

  const handleCardStation2 = () => {
    soundEngine.playPageTurn();
    if (state.collectedFortune) {
      onOpenFortuneModal();
    } else {
      navigateOrMap(2);
    }
  };

  const handleCardStation3 = () => {
    soundEngine.playPageTurn();
    onOpenCoasterModal();
  };

  const handleCardStation4 = () => {
    soundEngine.playPageTurn();
    setRiceCakeModalOpen(true);
  };

  const toggleStickerFlip = (id: string) => {
    soundEngine.playPageTurn();
    setFlippedStickerIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleToggleAllStickers = () => {
    soundEngine.playPageTurn();
    setFlippedStickerIds(
      allStickersFlipped ? [] : ARCHIVE_HAKKA_STICKERS.map((s) => s.id)
    );
  };

  const hasPostcards = state.completedStations.includes(5);
  const hasFilmRoll =
    state.completedStations.includes(6) || state.photoCaptured;
  const activePostcard = ARCHIVE_POSTCARDS[activePostcardIdx] || ARCHIVE_POSTCARDS[0];
  const activeFilmFrame = ARCHIVE_FILM_ROLL[activeFilmIdx] || ARCHIVE_FILM_ROLL[0];
  const isFilmExpanded = filmPullPct >= 62;

  const handleCardStation5 = () => {
    soundEngine.playPageTurn();
    setPostcardFlipped(false);
    setPostcardModalOpen(true);
  };

  const handleCardStation6 = () => {
    soundEngine.playPageTurn();
    setFilmPullPct(28);
    setFilmRollModalOpen(true);
  };

  const handleFilmPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    filmDragRef.current = {
      active: true,
      startX: e.clientX,
      startPull: filmPullPct,
      moved: false,
      lastTickBucket: Math.floor(filmPullPct / 20),
    };
  };

  const handleFilmPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!filmDragRef.current.active) return;
    const dx = e.clientX - filmDragRef.current.startX;
    if (!filmDragRef.current.moved && Math.abs(dx) > 4) {
      filmDragRef.current.moved = true;
      setIsDraggingFilm(true);
      if (!e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.setPointerCapture(e.pointerId);
      }
    }
    if (!filmDragRef.current.moved) return;
    const dragSpan = 200;
    const nextPull = Math.max(
      18,
      Math.min(100, filmDragRef.current.startPull + (dx / dragSpan) * 100)
    );
    const bucket = Math.floor(nextPull / 18);
    if (bucket !== filmDragRef.current.lastTickBucket) {
      filmDragRef.current.lastTickBucket = bucket;
      soundEngine.playFilmWinderTick();
    }
    setFilmPullPct(nextPull);
  };

  const handleFilmPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!filmDragRef.current.active) return;
    const wasMoved = filmDragRef.current.moved;
    filmDragRef.current.active = false;
    setIsDraggingFilm(false);
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    if (wasMoved) {
      window.setTimeout(() => {
        filmDragRef.current.moved = false;
      }, 0);
    }
  };

  const handleToggleFilmRoll = () => {
    soundEngine.playFilmWinderTick();
    setFilmPullPct((prev) => (prev >= 62 ? 18 : 100));
  };

  const handleSelectFilmFrame = (idx: number) => {
    if (filmDragRef.current.moved) return;
    soundEngine.playFilmWinderTick();
    setActiveFilmIdx(idx);
    if (filmPullPct < 75) {
      setFilmPullPct(100);
    }
  };

  return (
    <div className="animate-page-enter space-y-8">
      {/* 旅程完成主典藏畫卷：灑金宣紙水墨山嵐與細金茶花博物館裝裱背景 */}
      <section className="relative overflow-hidden border border-[#A48659]/50 bg-[#F7F1E4] shadow-[0_24px_56px_-24px_rgba(44,34,22,0.32)]">
        {/* 高級細緻感灑金宣紙與淡墨遠山細金茶花底圖 */}
        <img
          src={ASSETS.finaleArchiveBackdrop}
          alt=""
          aria-hidden="true"
          referrerPolicy="no-referrer"
          draggable={false}
          className="absolute inset-0 w-full h-full object-cover object-center opacity-95 select-none pointer-events-none"
        />

        {/* 中央溫潤宣白暈光幕：保留左右兩側細金茶花與淡墨遠山，確保中央字體與藏品對比極致清晰 */}
        <div
          aria-hidden="true"
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              'radial-gradient(ellipse 68% 74% at 50% 44%, rgba(253,250,243,0.86) 0%, rgba(250,245,235,0.62) 64%, rgba(244,236,220,0.28) 100%)',
          }}
        />

        {/* 內嵌博物館雙層古銅細金畫框線與四角書畫回紋角飾 */}
        <div
          aria-hidden="true"
          className="absolute inset-2.5 sm:inset-4 border border-[#B09264]/35 pointer-events-none"
        />
        <ArchivalCornerOrnament className="absolute top-3.5 left-3.5 sm:top-5 sm:left-5" />
        <ArchivalCornerOrnament className="absolute top-3.5 right-3.5 sm:top-5 sm:right-5 scale-x-[-1]" />
        <ArchivalCornerOrnament className="absolute bottom-3.5 left-3.5 sm:bottom-5 sm:left-5 scale-y-[-1]" />
        <ArchivalCornerOrnament className="absolute bottom-3.5 right-3.5 sm:bottom-5 sm:right-5 scale-[-1]" />

        <div className="relative z-10 px-5 py-9 sm:px-12 sm:py-14 space-y-10">
          {/* 典藏卷首標題區 */}
          <div className="text-center max-w-2xl mx-auto space-y-3.5">
            <div className="flex items-center justify-center gap-3 text-[11px] tracking-[0.34em] text-[#7A5E35] font-serif-tc font-semibold">
              <span
                className="h-px w-10 bg-gradient-to-r from-transparent to-[#B29362]/80"
                aria-hidden="true"
              />
              <span>旅程完成 · 六色套印合璧成畫</span>
              <span
                className="h-px w-10 bg-gradient-to-l from-transparent to-[#B29362]/80"
                aria-hidden="true"
              />
            </div>
            <h2 className="font-serif-tc text-2xl sm:text-[32px] font-black text-[#1F2524] leading-snug text-balance tracking-[0.06em]">
              六道時光印記已經準備就緒，現在，換你走進北埔的故事。
            </h2>
            <p className="font-serif-tc text-sm sm:text-[15px] text-[#8E3224] font-medium tracking-[0.16em]">
              品味北埔，不只是一次走讀，而是一場跨越時空的文學相遇。
            </p>
          </div>

          {/* 完整六色套色印章畫卷（置於博物館雙層宣紙古銅裝裱框中） */}
          <div className="max-w-3xl mx-auto space-y-4">
            <div className="p-2.5 sm:p-3.5 bg-gradient-to-b from-[#FFFDF9]/92 to-[#F5EFE1]/90 border border-[#AE9060]/45 shadow-[0_20px_44px_-24px_rgba(38,28,16,0.34)]">
              <div className="p-1 border border-[#C3A97B]/35 bg-[#FCF9F2]">
                <LayeredStampArtwork
                  stampedStations={visibleLayers}
                  justStampedId={justStampedId}
                />
              </div>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-3 px-1 text-xs text-[#4F473D]">
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
                {STAMP_LAYERS.map((layer) => (
                  <span
                    key={layer.stationId}
                    title={layer.literaryQuote}
                    className="inline-flex items-center gap-1.5"
                  >
                    <span
                      className="w-2.5 h-2.5 rounded-full inline-block ring-1 ring-black/15"
                      style={{ backgroundColor: layer.inkColor }}
                    />
                    <span className="font-serif-tc tracking-wider">
                      {layer.inkName}
                    </span>
                  </span>
                ))}
              </div>
              <button
                type="button"
                disabled={state.completedStations.length === 0}
                onClick={handleReplayStampPainting}
                className={`inline-flex items-center gap-1.5 px-4 py-1.5 border font-serif-tc font-bold tracking-wider whitespace-nowrap shadow-[0_4px_12px_-8px_rgba(44,34,22,0.35)] ${
                  state.completedStations.length > 0
                    ? 'tactile-interactive border-[#9B7E52]/55 bg-[#FFFDF8]/95 hover:bg-[#F1E8D7] text-[#242B2A] cursor-pointer'
                    : 'border-[#5A6762]/25 bg-[#ECE8DD] text-[#7A817D] cursor-not-allowed'
                }`}
              >
                <Play className="w-3.5 h-3.5 text-[#3F594A]" />
                {state.completedStations.length >= 6
                  ? '重播六色套印成畫'
                  : state.completedStations.length > 0
                    ? `重播已蓋 ${state.completedStations.length} 色印章`
                    : '尚未蓋章（完成關卡後可預覽）'}
              </button>
            </div>
          </div>

          {/* 古銅細金菱紋分隔線 */}
          <div
            aria-hidden="true"
            className="max-w-3xl mx-auto flex items-center gap-3"
          >
            <span className="h-px flex-1 bg-gradient-to-r from-transparent via-[#B49461]/55 to-[#B49461]/65" />
            <span className="w-2 h-2 rotate-45 border border-[#A5834F]/75 bg-[#FAF5E9]" />
            <span className="h-px flex-1 bg-gradient-to-l from-transparent via-[#B49461]/55 to-[#B49461]/65" />
          </div>

          {/* 我的北埔走讀典藏錄：博物館典藏冊裝裱畫廊 */}
          <div className="max-w-4xl mx-auto relative bg-gradient-to-b from-[#FFFDF9]/88 via-[#FAF4E8]/86 to-[#F4EBDC]/88 backdrop-blur-[2px] border border-[#AE8F5F]/50 shadow-[0_22px_50px_-28px_rgba(38,26,14,0.38)] p-5 sm:p-8 lg:p-9">
            {/* 內嵌細金裝裱線 */}
            <div
              aria-hidden="true"
              className="absolute inset-2 sm:inset-3 border border-[#C4A877]/35 pointer-events-none"
            />

            <div className="relative z-10 space-y-6">
              {/* 典藏錄卷首抬頭 */}
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-[#B29362]/30">
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2.5">
                    <span className="inline-flex items-center justify-center w-5 h-5 border border-[#9A3A2B]/75 bg-[#FAF4E8] text-[#9A3A2B] font-serif-tc text-[10px] font-bold leading-none shrink-0">
                      藏
                    </span>
                    <span className="font-mono text-[10px] sm:text-[11px] tracking-[0.26em] text-[#85693E] uppercase">
                      BEIPU LITERARY ARCHIVE · FOLIO 01–06
                    </span>
                  </div>
                  <h3 className="font-serif-tc text-xl sm:text-2xl font-bold text-[#1F2524] tracking-[0.14em]">
                    我的北埔走讀典藏錄
                  </h3>
                  <p className="text-xs sm:text-[13px] font-serif-tc text-[#645747] tracking-wide">
                    六站手札藏品皆已裝裱入冊，點選任一典藏展牌即可展開細賞。
                  </p>
                </div>

                <div className="flex sm:flex-col items-baseline sm:items-end justify-between gap-1 text-right shrink-0">
                  <span className="font-mono text-[10px] tracking-[0.22em] text-[#8B6F45] uppercase">
                    CURATED COLLECTION
                  </span>
                  <p className="font-serif-tc text-xs sm:text-sm text-[#4A3E30] tabular-nums">
                    已集印藏品{' '}
                    <strong className="font-serif-tc text-base sm:text-lg text-[#9A3A2B] font-black">
                      {state.completedStations.length}
                    </strong>{' '}
                    <span className="text-[#8B7B67]">/ 6 件</span>
                  </p>
                </div>
              </div>

              {/* 六座博物館裝裱典藏展牌 */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5 text-left">
                {/* 第一站：龍瑛宗文學館 — 專屬〈黃家〉角色卡 */}
                <button
                  type="button"
                  onClick={handleCardStation1}
                  className="tactile-interactive group relative p-4 sm:p-5 bg-gradient-to-br from-[#FFFDF9]/96 via-[#FCF8EE]/94 to-[#F5EDE0]/92 hover:from-[#FFFFFF] hover:to-[#F9F3E6] border border-[#AE9060]/40 hover:border-[#8D6C3B] shadow-[0_12px_28px_-20px_rgba(44,32,18,0.36)] hover:shadow-[0_18px_36px_-18px_rgba(44,32,18,0.42)] text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2F4A52] flex items-stretch gap-4 overflow-hidden"
                >
                  <span
                    aria-hidden="true"
                    className="absolute inset-1.5 border border-[#C6AC7E]/25 group-hover:border-[#B2915B]/45 transition-colors pointer-events-none"
                  />
                  <span
                    aria-hidden="true"
                    className="absolute top-2.5 right-3 font-mono text-[9.5px] tracking-[0.22em] text-[#9A8056]/80"
                  >
                    NO.01
                  </span>

                  {/* 博物館雙層襯框縮圖 */}
                  <div className="relative z-10 w-[74px] h-[94px] shrink-0 p-1 bg-[#F9F4E8] border border-[#B5996B]/55 shadow-[0_6px_14px_-8px_rgba(38,28,16,0.32)] flex items-center justify-center self-center">
                    <div
                      className="w-full h-full overflow-hidden border bg-[#EFE9DA] flex items-center justify-center"
                      style={{
                        borderColor: charProfile
                          ? `${charProfile.themeColor}55`
                          : 'rgba(158, 130, 90, 0.3)',
                      }}
                    >
                      {charProfile ? (
                        <img
                          src={CHARACTER_PORTRAITS[charProfile.id]}
                          alt={`${charProfile.name}人物畫像`}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover object-top group-hover:scale-106 transition-transform duration-500"
                        />
                      ) : (
                        <span className="font-serif-tc text-xl font-bold text-[#7C6E5B]/60">
                          文
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="relative z-10 flex-1 min-w-0 flex flex-col justify-between py-0.5 pr-4">
                    <div className="space-y-1">
                      <p
                        className="text-[11px] font-serif-tc tracking-[0.14em] font-semibold flex items-center gap-1.5"
                        style={{
                          color: charProfile ? charProfile.themeColor : '#3E5A63',
                        }}
                      >
                        <span
                          aria-hidden="true"
                          className="w-1.5 h-1.5 rounded-full shrink-0"
                          style={{
                            backgroundColor: charProfile
                              ? charProfile.themeColor
                              : '#3E5A63',
                          }}
                        />
                        <span className="truncate">第一站 · 龍瑛宗文學館</span>
                      </p>
                      <p className="font-serif-tc font-bold text-base text-[#1F2524] tracking-wide truncate">
                        {charProfile
                          ? `${charProfile.name}｜${charProfile.archetypeTitle}`
                          : '尚未完成測驗'}
                      </p>
                      <p className="text-xs text-[#63584B] line-clamp-1 leading-relaxed">
                        {charProfile
                          ? `${charProfile.archetypeTagline} · ${charProfile.keywords.join(' · ')}`
                          : '完成〈黃家〉測驗領取專屬角色卡'}
                      </p>
                    </div>
                    <div className="pt-2 mt-2 border-t border-[#B89A68]/25 flex items-center justify-between">
                      <span
                        className="inline-flex items-center gap-1 text-xs font-serif-tc font-bold tracking-wider group-hover:text-[#9A3A2B] transition-colors"
                        style={{
                          color: charProfile ? charProfile.themeColor : '#2F4A52',
                        }}
                      >
                        <span>
                          {charProfile ? '細賞專屬角色卡' : '前往第一站探索'}
                        </span>
                        <ArrowUpRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                      </span>
                    </div>
                  </div>
                </button>

                {/* 第二站：慈天宮 — 電子祈福籤 */}
                <button
                  type="button"
                  onClick={handleCardStation2}
                  className="tactile-interactive group relative p-4 sm:p-5 bg-gradient-to-br from-[#FFFDF9]/96 via-[#FCF8EE]/94 to-[#F5EDE0]/92 hover:from-[#FFFFFF] hover:to-[#F9F3E6] border border-[#AE9060]/40 hover:border-[#8D6C3B] shadow-[0_12px_28px_-20px_rgba(44,32,18,0.36)] hover:shadow-[0_18px_36px_-18px_rgba(44,32,18,0.42)] text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9B3526] flex items-stretch gap-4 overflow-hidden"
                >
                  <span
                    aria-hidden="true"
                    className="absolute inset-1.5 border border-[#C6AC7E]/25 group-hover:border-[#B2915B]/45 transition-colors pointer-events-none"
                  />
                  <span
                    aria-hidden="true"
                    className="absolute top-2.5 right-3 font-mono text-[9.5px] tracking-[0.22em] text-[#9A8056]/80"
                  >
                    NO.02
                  </span>

                  <div className="relative z-10 w-[80px] h-[102px] shrink-0 flex items-center justify-center self-center transition-transform duration-300 group-hover:scale-[1.04]">
                    <VintageFortuneSlipMini
                      slipNumber={state.collectedFortune?.slip.number}
                      slipTitle={state.collectedFortune?.slip.title}
                      luckLevel={state.collectedFortune?.slip.luckLevel}
                      size="md"
                    />
                  </div>

                  <div className="relative z-10 flex-1 min-w-0 flex flex-col justify-between py-0.5 pr-4">
                    <div className="space-y-1">
                      <p className="text-[11px] font-serif-tc tracking-[0.14em] font-semibold text-[#9B3526] flex items-center gap-1.5">
                        <span
                          aria-hidden="true"
                          className="w-1.5 h-1.5 rounded-full bg-[#9B3526] shrink-0"
                        />
                        <span className="truncate">第二站 · 慈天宮</span>
                      </p>
                      <p className="font-serif-tc font-bold text-base text-[#1F2524] tracking-wide truncate">
                        {state.collectedFortune
                          ? `${state.collectedFortune.slip.number} · ${state.collectedFortune.slip.title}`
                          : '尚未收藏詩籤'}
                      </p>
                      <p className="text-xs text-[#63584B] line-clamp-1 leading-relaxed">
                        {state.collectedFortune
                          ? `祈願主題：${state.collectedFortune.topicLabel}`
                          : '於慈天宮搖籤並收藏專屬電子祈福籤'}
                      </p>
                    </div>
                    <div className="pt-2 mt-2 border-t border-[#B89A68]/25 flex items-center justify-between">
                      <span className="inline-flex items-center gap-1 text-xs font-serif-tc font-bold tracking-wider text-[#9B3526] transition-colors">
                        <span>
                          {state.collectedFortune
                            ? '細賞我的祈福籤'
                            : '前往第二站抽籤'}
                        </span>
                        <ArrowUpRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                      </span>
                    </div>
                  </div>
                </button>

                {/* 第三站：三十九號北埔擂茶 — 客製文學陶瓷杯墊 */}
                <button
                  type="button"
                  onClick={handleCardStation3}
                  className="tactile-interactive group relative p-4 sm:p-5 bg-gradient-to-br from-[#FFFDF9]/96 via-[#FCF8EE]/94 to-[#F5EDE0]/92 hover:from-[#FFFFFF] hover:to-[#F9F3E6] border border-[#AE9060]/40 hover:border-[#8D6C3B] shadow-[0_12px_28px_-20px_rgba(44,32,18,0.36)] hover:shadow-[0_18px_36px_-18px_rgba(44,32,18,0.42)] text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2C5B44] flex items-stretch gap-4 overflow-hidden"
                >
                  <span
                    aria-hidden="true"
                    className="absolute inset-1.5 border border-[#C6AC7E]/25 group-hover:border-[#B2915B]/45 transition-colors pointer-events-none"
                  />
                  <span
                    aria-hidden="true"
                    className="absolute top-2.5 right-3 font-mono text-[9.5px] tracking-[0.22em] text-[#9A8056]/80"
                  >
                    NO.03
                  </span>

                  <div className="relative z-10 w-[74px] h-[94px] shrink-0 p-1 bg-[#F9F4E8] border border-[#B5996B]/55 shadow-[0_6px_14px_-8px_rgba(38,28,16,0.32)] flex items-center justify-center self-center">
                    <div className="w-full h-full border border-[#9E825A]/30 bg-[#EFE7D8] flex items-center justify-center overflow-hidden">
                      <div className="scale-[0.44] origin-center pointer-events-none group-hover:scale-[0.47] transition-transform duration-500">
                        <CustomCoasterArtwork
                          coasterState={state.customCoaster}
                          size="sm"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="relative z-10 flex-1 min-w-0 flex flex-col justify-between py-0.5 pr-4">
                    <div className="space-y-1">
                      <p className="text-[11px] font-serif-tc tracking-[0.14em] font-semibold text-[#2C5B44] flex items-center gap-1.5">
                        <span
                          aria-hidden="true"
                          className="w-1.5 h-1.5 rounded-full bg-[#2C5B44] shrink-0"
                        />
                        <span className="truncate">第三站 · 三十九號北埔擂茶</span>
                      </p>
                      <p className="font-serif-tc font-bold text-base text-[#1F2524] tracking-wide truncate">
                        {state.customCoaster.confirmed
                          ? state.customCoaster.customName.trim()
                            ? `${state.customCoaster.customName.trim()} 的文學杯墊`
                            : '專屬客製文學杯墊'
                          : '客製文學杯墊（預覽）'}
                      </p>
                      <p className="text-xs text-[#63584B] line-clamp-1 leading-relaxed">
                        「{coasterPhrase.phrase}」· {coasterTheme.name}
                      </p>
                    </div>
                    <div className="pt-2 mt-2 border-t border-[#B89A68]/25 flex items-center justify-between">
                      <span className="inline-flex items-center gap-1 text-xs font-serif-tc font-bold tracking-wider text-[#2C5B44] group-hover:text-[#9A3A2B] transition-colors">
                        <span>細賞專屬陶瓷杯墊</span>
                        <ArrowUpRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                      </span>
                    </div>
                  </div>
                </button>

                {/* 第四站：鄒記菜包 — 客家飲食文化水墨大貼紙簿（共六款米食） */}
                <button
                  type="button"
                  onClick={handleCardStation4}
                  className="tactile-interactive group relative p-4 sm:p-5 bg-gradient-to-br from-[#FFFDF9]/96 via-[#FCF8EE]/94 to-[#F5EDE0]/92 hover:from-[#FFFFFF] hover:to-[#F9F3E6] border border-[#AE9060]/40 hover:border-[#8D6C3B] shadow-[0_12px_28px_-20px_rgba(44,32,18,0.36)] hover:shadow-[0_18px_36px_-18px_rgba(44,32,18,0.42)] text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7B4F2B] flex items-stretch gap-4 overflow-hidden"
                >
                  <span
                    aria-hidden="true"
                    className="absolute inset-1.5 border border-[#C6AC7E]/25 group-hover:border-[#B2915B]/45 transition-colors pointer-events-none"
                  />
                  <span
                    aria-hidden="true"
                    className="absolute top-2.5 right-3 font-mono text-[9.5px] tracking-[0.22em] text-[#9A8056]/80"
                  >
                    NO.04
                  </span>

                  <div className="relative z-10 w-[74px] h-[94px] shrink-0 p-1 bg-[#F9F4E8] border border-[#B5996B]/55 shadow-[0_6px_14px_-8px_rgba(38,28,16,0.32)] flex items-center justify-center self-center">
                    <div
                      className="w-full h-full border border-[#B7A585] bg-[#E8E2D2] flex flex-col overflow-hidden"
                      style={{
                        backgroundImage:
                          'radial-gradient(rgba(122, 102, 76, 0.24) 0.7px, transparent 0.7px)',
                        backgroundSize: '6px 6px',
                      }}
                    >
                      <div className="h-3 bg-[#F5EFE0] border-b border-dashed border-[#B7A585] flex items-center justify-center shrink-0">
                        <span className="w-4 h-1 rounded-full bg-[#D8CEBA] border border-[#B5A486]" />
                      </div>
                      <div className="flex-1 grid grid-cols-2 gap-0.5 p-1 items-center justify-items-center">
                        {ARCHIVE_HAKKA_STICKERS.map((sticker) => (
                          <img
                            key={`thumb-${sticker.id}`}
                            src={sticker.image}
                            alt=""
                            aria-hidden="true"
                            referrerPolicy="no-referrer"
                            className="w-6 h-5 object-contain group-hover:scale-108 transition-transform duration-500"
                          />
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="relative z-10 flex-1 min-w-0 flex flex-col justify-between py-0.5 pr-4">
                    <div className="space-y-1">
                      <p className="text-[11px] font-serif-tc tracking-[0.14em] font-semibold text-[#7B4F2B] flex items-center gap-1.5">
                        <span
                          aria-hidden="true"
                          className="w-1.5 h-1.5 rounded-full bg-[#7B4F2B] shrink-0"
                        />
                        <span className="truncate">第四站 · 鄒記菜包</span>
                      </p>
                      <p className="font-serif-tc font-bold text-base text-[#1F2524] tracking-wide truncate">
                        {hasStickerSheet
                          ? '客家米食造型大貼紙簿'
                          : '客家米食大貼紙簿（典藏預覽）'}
                      </p>
                      <p className="text-xs text-[#63584B] line-clamp-1 leading-relaxed">
                        六款模切和紙貼紙：豬籠粄 · 紅龜粄 · 水粄 · 柿餅 · 小炒 · 麻糬
                      </p>
                    </div>
                    <div className="pt-2 mt-2 border-t border-[#B89A68]/25 flex items-center justify-between">
                      <span className="inline-flex items-center gap-1 text-xs font-serif-tc font-bold tracking-wider text-[#7B4F2B] group-hover:text-[#9A3A2B] transition-colors">
                        <span>展開大張米食貼紙簿</span>
                        <ArrowUpRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                      </span>
                    </div>
                  </div>
                </button>

                {/* 第五站：姜阿新洋樓、金廣福公館 — 手繪明信片組 */}
                <button
                  type="button"
                  onClick={handleCardStation5}
                  className="tactile-interactive group relative p-4 sm:p-5 bg-gradient-to-br from-[#FFFDF9]/96 via-[#FCF8EE]/94 to-[#F5EDE0]/92 hover:from-[#FFFFFF] hover:to-[#F9F3E6] border border-[#AE9060]/40 hover:border-[#8D6C3B] shadow-[0_12px_28px_-20px_rgba(44,32,18,0.36)] hover:shadow-[0_18px_36px_-18px_rgba(44,32,18,0.42)] text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7D4532] flex items-stretch gap-4 overflow-hidden"
                >
                  <span
                    aria-hidden="true"
                    className="absolute inset-1.5 border border-[#C6AC7E]/25 group-hover:border-[#B2915B]/45 transition-colors pointer-events-none"
                  />
                  <span
                    aria-hidden="true"
                    className="absolute top-2.5 right-3 font-mono text-[9.5px] tracking-[0.22em] text-[#9A8056]/80"
                  >
                    NO.05
                  </span>

                  <div className="relative z-10 w-[74px] h-[94px] shrink-0 p-1 bg-[#F9F4E8] border border-[#B5996B]/55 shadow-[0_6px_14px_-8px_rgba(38,28,16,0.32)] flex items-center justify-center self-center">
                    <div className="relative w-full h-full border border-[#9E825A]/30 bg-[#F2E9D7] flex items-center justify-center p-1 overflow-hidden">
                      <img
                        src={ASSETS.postcardJinguangfuHanddrawn}
                        alt=""
                        aria-hidden="true"
                        referrerPolicy="no-referrer"
                        className="absolute w-12 h-9 object-cover border border-[#FAF4E8] shadow-xs -rotate-6 -translate-y-2 opacity-85"
                      />
                      <img
                        src={ASSETS.postcardJiangHanddrawn}
                        alt="姜阿新洋樓與金廣福公館手繪明信片組"
                        referrerPolicy="no-referrer"
                        className="relative z-10 w-13 h-10 object-cover border border-[#FAF4E8] shadow-sm rotate-3 translate-y-1.5 group-hover:scale-108 transition-transform duration-500"
                      />
                    </div>
                  </div>

                  <div className="relative z-10 flex-1 min-w-0 flex flex-col justify-between py-0.5 pr-4">
                    <div className="space-y-1">
                      <p className="text-[11px] font-serif-tc tracking-[0.14em] font-semibold text-[#7D4532] flex items-center gap-1.5">
                        <span
                          aria-hidden="true"
                          className="w-1.5 h-1.5 rounded-full bg-[#7D4532] shrink-0"
                        />
                        <span className="truncate">第五站 · 姜阿新洋樓、金廣福公館</span>
                      </p>
                      <p className="font-serif-tc font-bold text-base text-[#1F2524] tracking-wide truncate">
                        {hasPostcards
                          ? '歷史建築手繪明信片組'
                          : '手繪明信片組（典藏預覽）'}
                      </p>
                      <p className="text-xs text-[#63584B] line-clamp-1 leading-relaxed">
                        姜阿新洋樓 · 金廣福公館 雙款淡彩水墨明信片
                      </p>
                    </div>
                    <div className="pt-2 mt-2 border-t border-[#B89A68]/25 flex items-center justify-between">
                      <span className="inline-flex items-center gap-1 text-xs font-serif-tc font-bold tracking-wider text-[#7D4532] group-hover:text-[#9A3A2B] transition-colors">
                        <span>細賞雙款手繪明信片</span>
                        <ArrowUpRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                      </span>
                    </div>
                  </div>
                </button>

                {/* 第六站：鄧南光影像紀念館 — 復古底片造型鑰匙圈與膠捲 */}
                <button
                  type="button"
                  onClick={handleCardStation6}
                  className="tactile-interactive group relative p-4 sm:p-5 bg-gradient-to-br from-[#FFFDF9]/96 via-[#FCF8EE]/94 to-[#F5EDE0]/92 hover:from-[#FFFFFF] hover:to-[#F9F3E6] border border-[#AE9060]/40 hover:border-[#8D6C3B] shadow-[0_12px_28px_-20px_rgba(44,32,18,0.36)] hover:shadow-[0_18px_36px_-18px_rgba(44,32,18,0.42)] text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#922D48] flex items-stretch gap-4 overflow-hidden"
                >
                  <span
                    aria-hidden="true"
                    className="absolute inset-1.5 border border-[#C6AC7E]/25 group-hover:border-[#B2915B]/45 transition-colors pointer-events-none"
                  />
                  <span
                    aria-hidden="true"
                    className="absolute top-2.5 right-3 font-mono text-[9.5px] tracking-[0.22em] text-[#9A8056]/80"
                  >
                    NO.06
                  </span>

                  <div className="relative z-10 w-[74px] h-[94px] shrink-0 p-1 bg-[#F9F4E8] border border-[#B5996B]/55 shadow-[0_6px_14px_-8px_rgba(38,28,16,0.32)] flex items-center justify-center self-center">
                    <div className="w-full h-full border border-[#9E825A]/30 bg-[#EFE7D8] flex items-center justify-center p-1 overflow-hidden">
                      <img
                        src={ASSETS.dengFilmCanisterCutout}
                        alt="鄧南光影像紀念館復古底片膠捲鑰匙圈"
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-contain group-hover:scale-108 transition-transform duration-500 drop-shadow-[0_4px_6px_rgba(32,22,14,0.22)]"
                      />
                    </div>
                  </div>

                  <div className="relative z-10 flex-1 min-w-0 flex flex-col justify-between py-0.5 pr-4">
                    <div className="space-y-1">
                      <p className="text-[11px] font-serif-tc tracking-[0.14em] font-semibold text-[#922D48] flex items-center gap-1.5">
                        <span
                          aria-hidden="true"
                          className="w-1.5 h-1.5 rounded-full bg-[#922D48] shrink-0"
                        />
                        <span className="truncate">第六站 · 鄧南光影像紀念館</span>
                      </p>
                      <p className="font-serif-tc font-bold text-base text-[#1F2524] tracking-wide truncate">
                        {hasFilmRoll
                          ? '復古底片膠捲鑰匙圈'
                          : '復古底片膠捲（典藏預覽）'}
                      </p>
                      <p className="text-xs text-[#63584B] line-clamp-1 leading-relaxed">
                        35mm 銀鹽底片卷 · 內含四格北埔懷舊黑白影像
                      </p>
                    </div>
                    <div className="pt-2 mt-2 border-t border-[#B89A68]/25 flex items-center justify-between">
                      <span className="inline-flex items-center gap-1 text-xs font-serif-tc font-bold tracking-wider text-[#922D48] group-hover:text-[#9A3A2B] transition-colors">
                        <span>拉開細賞復古底片卷</span>
                        <ArrowUpRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                      </span>
                    </div>
                  </div>
                </button>
              </div>
            </div>
          </div>

          {/* 主要操作按鈕：引導前往最後一頁「選擇走讀方式 × 實地報名表單」 */}
          <div className="pt-1 flex flex-wrap items-center justify-center gap-3.5">
            <button
              type="button"
              onClick={() => {
                soundEngine.playPageTurn();
                onGoToRules();
              }}
              className="tactile-interactive inline-flex items-center gap-2 px-8 py-3.5 bg-[#9A3A2B] hover:bg-[#7E2C20] text-[#FAF6EC] font-serif-tc font-bold text-sm sm:text-base tracking-[0.16em] cursor-pointer shadow-[0_10px_24px_-12px_rgba(122,42,30,0.65)]"
            >
              <BookOpen className="w-4 h-4" />
              立即報名・親訪真實北埔
            </button>

            <button
              type="button"
              onClick={() => {
                soundEngine.playPageTurn();
                onGoToMap();
              }}
              className="tactile-interactive inline-flex items-center gap-2 px-6 py-3 border border-[#9B7E52]/55 bg-[#FFFDF8]/95 hover:bg-[#EFE7D6] text-[#242B2A] font-serif-tc font-bold text-sm tracking-[0.12em] cursor-pointer shadow-[0_6px_16px_-12px_rgba(44,32,18,0.4)]"
            >
              <Compass className="w-4 h-4 text-[#7A5E35]" />
              再次探索六大關卡
            </button>

            <button
              type="button"
              onClick={() => {
                soundEngine.playPageTurn();
                onRestartGame();
              }}
              className="inline-flex items-center gap-1.5 px-4 py-3 text-xs font-serif-tc tracking-wider text-[#5B5246] hover:text-[#9A3A2B] cursor-pointer transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              重新開始並重設進度
            </button>
          </div>
        </div>
      </section>

      {/* 完整活動資訊總整理 */}
      <section className="xuan-paper archive-frame p-6 sm:p-8 space-y-6">
        <div className="border-b border-[#5A6762]/20 pb-3">
          <p className="text-xs tracking-widest text-[#4A6352] font-medium">
            行前速查手冊
          </p>
          <h3 className="font-serif-tc text-xl font-bold text-[#2C3332] mt-1">
            「品味北埔」完整活動資訊總整理
          </h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm text-[#2C3332]">
          <div className="space-y-3">
            <h4 className="font-serif-tc font-bold text-[#4A6352]">
              活動場次與起終點
            </h4>
            <ul className="space-y-1.5 text-[#47514E] leading-relaxed">
              <li>・場次時間：上午場 09:00–12:30 ／ 下午場 13:30–17:00</li>
              <li>・預計人數：每場預計 16–25 人</li>
              <li>・集合與終點：起點及最終兌獎地點皆為「龍瑛宗文學館」</li>
              <li>
                ・建議路線：龍瑛宗文學館 → 慈天宮 → 三十九號北埔擂茶 → 鄒記菜包 →
                姜阿新洋樓、金廣福公館 → 鄧南光影像紀念館 → 返回龍瑛宗文學館
              </li>
            </ul>
          </div>

          <div className="space-y-3">
            <h4 className="font-serif-tc font-bold text-[#A34232]">
              參與方式與兌獎規定
            </h4>
            <ul className="space-y-1.5 text-[#47514E] leading-relaxed">
              <li>
                ・完整走讀：需事先報名，依規定時間集合、按預約時段參訪古蹟，集滿六枚套色印章並準時返回文學館，即符合限量文學與北埔文化禮盒兌換資格。
              </li>
              <li>
                ・自由闖關：不需事先報名，領取通行證依自身步調探索，各店家體驗費依現場規定自理，可領取各站紀念小物，但不具限量禮盒兌換資格。
              </li>
              <li>
                ・現場集章以紙本「北埔文學通行證」及工作人員／合作店家實際蓋章為準；本網頁遊戲僅作為活動前導互動體驗。
              </li>
            </ul>
          </div>
        </div>

        {/* 六站紀念小物一覽表 */}
        <div className="pt-4 border-t border-[#5A6762]/20">
          <h4 className="font-serif-tc font-bold text-sm text-[#2C3332] mb-3">
            六大關卡與各站紀念小物一覽
          </h4>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-[#5A6762]/25 text-[#555F5B]">
                  <th className="py-2.5 pr-4 font-serif-tc font-bold">站別</th>
                  <th className="py-2.5 pr-4 font-serif-tc font-bold">
                    地點與關卡
                  </th>
                  <th className="py-2.5 pr-4 font-serif-tc font-bold">
                    時間特性
                  </th>
                  <th className="py-2.5 font-serif-tc font-bold">紀念小物</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#5A6762]/15 text-[#2C3332]">
                {STATIONS.map((st) => (
                  <tr key={st.id}>
                    <td className="py-2.5 pr-4 font-serif-tc font-bold text-[#A34232] whitespace-nowrap">
                      {st.orderLabel}
                    </td>
                    <td className="py-2.5 pr-4">
                      <span className="font-medium">{st.name}</span>
                      <span className="text-[#5B6662]"> · {st.stageTitle}</span>
                    </td>
                    <td className="py-2.5 pr-4 text-xs text-[#555F5B] whitespace-nowrap">
                      {st.scheduleType === 'fixed-start-end'
                        ? '起點／終點'
                        : st.scheduleType === 'fixed-booking'
                          ? '固定預約時段'
                          : '彈性探索'}
                    </td>
                    <td className="py-2.5 font-medium">
                      {st.id === 1 ? '專屬角色卡' : st.souvenir}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* 第一站典藏彈窗：龍瑛宗文學館 · 專屬〈黃家〉角色卡 */}
      {characterModalOpen && charProfile && (
        <div
          className="fixed inset-0 z-50 bg-[#1B1612]/76 backdrop-blur-[2px] flex items-center justify-center p-4"
          onClick={() => setCharacterModalOpen(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="collected-character-title"
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg bg-[#2C4249] p-2.5 shadow-2xl animate-page-enter max-h-[90vh] overflow-y-auto"
          >
            <div
              className="bg-[#FAF5E9] border-2 p-5 sm:p-6 space-y-4"
              style={{ borderColor: charProfile.themeColor }}
            >
              <div className="flex items-start justify-between gap-2 border-b border-[#2C4249]/25 pb-3">
                <div>
                  <p
                    className="text-[11px] tracking-widest font-serif-tc font-bold"
                    style={{ color: charProfile.themeColor }}
                  >
                    第一站龍瑛宗文學館 · {charProfile.archetypeTitle}（{charProfile.archetypeTagline}）
                  </p>
                  <h3
                    id="collected-character-title"
                    className="font-serif-tc text-xl font-black text-[#262D2C] mt-1"
                  >
                    〈黃家〉{charProfile.name}｜{charProfile.relationLabel}
                  </h3>
                  <p className="text-[11px] font-serif-tc tracking-[0.14em] text-[#5B5246] mt-0.5">
                    {charProfile.keywords.join(' ／ ')}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setCharacterModalOpen(false)}
                  aria-label="關閉角色典藏卡視窗"
                  className="p-1 text-[#4E5A58] hover:text-[#A34232] cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="flex flex-col sm:flex-row gap-4 items-center sm:items-start">
                <div
                  className="relative w-32 sm:w-36 aspect-[3/4] shrink-0 overflow-hidden border bg-[#EFE8D8] shadow-sm"
                  style={{ borderColor: `${charProfile.themeColor}66` }}
                >
                  <img
                    src={CHARACTER_PORTRAITS[charProfile.id]}
                    alt={`${charProfile.name}角色典藏插畫`}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover object-top"
                  />
                  <span
                    className="absolute top-2 right-2 px-1.5 py-1 border bg-[#FAF4E8]/92 font-serif-tc text-[10px] font-bold tracking-[0.2em]"
                    style={{
                      writingMode: 'vertical-rl',
                      borderColor: charProfile.themeColor,
                      color: charProfile.themeColor,
                    }}
                  >
                    {charProfile.sealLabel}
                  </span>
                </div>

                <div className="flex-1 space-y-2.5 text-sm text-[#353D3B]">
                  <p
                    className="font-serif-tc font-bold text-base"
                    style={{ color: charProfile.themeColor }}
                  >
                    {charProfile.roleTag}
                  </p>
                  <p className="leading-relaxed">{charProfile.shortDesc}</p>
                  <p className="text-xs text-[#594E41] pt-1 border-t border-[#8E734B]/22 leading-relaxed">
                    <strong className="text-[#262D2C]">性格核心：</strong>
                    {charProfile.tendencySummary}
                  </p>
                </div>
              </div>

              <dl
                className="p-3.5 border space-y-2 text-xs font-serif-tc"
                style={{
                  borderColor: `${charProfile.themeColor}38`,
                  backgroundColor: charProfile.themeTint,
                }}
              >
                <div>
                  <dt className="font-bold" style={{ color: charProfile.themeColor }}>
                    思考模式
                  </dt>
                  <dd className="text-[#2E363D] mt-0.5 leading-relaxed">
                    {charProfile.thinkingStyle}
                  </dd>
                </div>
                <div className="pt-1.5 border-t border-[#8E734B]/18">
                  <dt className="font-bold" style={{ color: charProfile.themeColor }}>
                    核心價值
                  </dt>
                  <dd className="text-[#2E363D] mt-0.5 leading-relaxed">
                    {charProfile.coreValue}
                  </dd>
                </div>
                <div className="pt-1.5 border-t border-[#8E734B]/18">
                  <dt className="font-bold" style={{ color: charProfile.themeColor }}>
                    行為傾向
                  </dt>
                  <dd className="text-[#2E363D] mt-0.5 leading-relaxed">
                    {charProfile.actionTendency}
                  </dd>
                </div>
              </dl>

              <p className="text-[11px] text-[#665C4E] font-serif-tc">
                {charProfile.literaryNote}
              </p>

              <button
                type="button"
                onClick={() => setCharacterModalOpen(false)}
                className="tactile-interactive w-full py-2.5 text-[#FAF5E8] font-serif-tc font-bold text-sm tracking-widest cursor-pointer"
                style={{ backgroundColor: charProfile.themeColor }}
              >
                收進手札
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 第四站典藏彈窗：鄒記菜包 · 大張客家飲食文化水墨和紙貼紙簿（共六款） */}
      {riceCakeModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-[#1B120B]/78 backdrop-blur-[2px] flex items-center justify-center p-3 sm:p-4"
          onClick={() => setRiceCakeModalOpen(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="collected-ricecake-title"
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-3xl bg-[#6B462B] p-2.5 shadow-2xl animate-page-enter max-h-[92vh] overflow-y-auto"
          >
            <div className="bg-[#FAF4E8] border-2 border-[#4F321D] p-4 sm:p-6 space-y-4">
              <div className="flex items-start justify-between gap-2 border-b border-[#6B462B]/25 pb-3">
                <div>
                  <p className="text-[11px] tracking-widest text-[#9E3B2B] font-serif-tc font-bold">
                    品味北埔 · 第四站鄒記菜包 · 台灣懷舊工筆水墨和紙大貼紙頁
                  </p>
                  <h3
                    id="collected-ricecake-title"
                    className="font-serif-tc text-xl font-black text-[#352315] mt-1"
                  >
                    客家飲食文化水墨大貼紙簿（共六款）
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setRiceCakeModalOpen(false)}
                  aria-label="關閉客家米食大貼紙簿視窗"
                  className="p-1 text-[#593E2B] hover:text-[#9B3526] cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#5E4936]">
                <p className="font-serif-tc">
                  輕點大張離型紙上的任一款客家米食貼紙，即可翻開細讀背紙上的風土介紹。
                  {votedCake && (
                    <span className="ml-1.5 font-bold text-[#8E4F1E]">
                      （你的票選最愛：{votedCake.name}）
                    </span>
                  )}
                </p>
                <button
                  type="button"
                  onClick={handleToggleAllStickers}
                  className="px-3 py-1.5 text-xs font-serif-tc font-bold text-[#593E2B] bg-[#F3EAD8] hover:bg-[#E9DBBF] border border-[#6E4E2E]/35 cursor-pointer transition-colors whitespace-nowrap"
                >
                  {allStickersFlipped ? '全部貼回正面 ↺' : '全部翻開看背紙 ↻'}
                </button>
              </div>

              {/* 鄒記菜包獲得之整張離型紙模切和紙大貼紙頁 */}
              <div
                className="relative rounded-2xl border-2 border-[#C8B99D] bg-[#E8E2D2] shadow-[inset_0_1px_0_rgba(255,255,255,0.75),0_12px_26px_-16px_rgba(53,35,21,0.35)] overflow-hidden"
                style={{
                  backgroundImage:
                    'radial-gradient(rgba(122, 102, 76, 0.22) 1px, transparent 1px)',
                  backgroundSize: '16px 16px',
                }}
              >
                {/* 貼紙頁吊卡封頭 */}
                <div className="relative bg-[#F5EFE0]/95 px-4 pt-3.5 pb-3 border-b-2 border-dashed border-[#B7A585]/80 flex flex-col sm:flex-row items-center justify-between gap-1.5">
                  <span
                    aria-hidden="true"
                    className="w-11 h-2.5 rounded-full bg-[#DCD4C2] border border-[#B5A486] shadow-[inset_0_2px_4px_rgba(68,50,30,0.28)] sm:absolute sm:left-1/2 sm:-translate-x-1/2 sm:top-2"
                  />
                  <div className="flex items-center gap-2 text-[11px] font-serif-tc tracking-[0.18em] text-[#5D4B3A] sm:pt-2.5">
                    <span className="font-bold text-[#9E3B2B]">北埔鄒記老舖</span>
                    <span aria-hidden="true">·</span>
                    <span>模切和紙貼紙頁 NO.04</span>
                  </div>
                  <div className="flex items-center gap-1.5 text-[10px] font-mono tracking-[0.15em] text-[#6F5E4B] sm:pt-2.5">
                    <span>DIE-CUT WASHI STICKERS</span>
                    <span aria-hidden="true">·</span>
                    <span>6 PCS</span>
                  </div>
                </div>

                {/* 六款去背模切客家米食貼紙大頁 */}
                <div className="px-4 py-6 sm:px-6 sm:py-7 grid grid-cols-2 sm:grid-cols-3 gap-x-4 gap-y-6">
                  {ARCHIVE_HAKKA_STICKERS.map((sticker, idx) => {
                    const isFlipped = flippedStickerIds.includes(sticker.id);
                    return (
                      <div
                        key={sticker.id}
                        className="flex flex-col items-center text-center"
                      >
                        <button
                          type="button"
                          aria-pressed={isFlipped}
                          aria-label={`${sticker.title}和紙貼紙，${isFlipped ? '目前顯示風土故事，點擊回到正面' : '點擊翻開閱讀風土介紹'}`}
                          onClick={() => toggleStickerFlip(sticker.id)}
                          className="group relative w-full h-[144px] sm:h-[164px] flex items-center justify-center cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C67622]/70"
                        >
                          {!isFlipped ? (
                            <div
                              className={`relative w-full h-full flex items-center justify-center transition-all duration-300 ${sticker.tiltClass} group-hover:-translate-y-1.5 group-hover:rotate-0 group-hover:scale-[1.05]`}
                            >
                              <img
                                src={sticker.image}
                                alt={`${sticker.title}水墨去背模切貼紙`}
                                referrerPolicy="no-referrer"
                                draggable={false}
                                className="max-w-[92%] max-h-[92%] w-auto h-auto object-contain select-none drop-shadow-[0_7px_10px_rgba(53,35,21,0.28)]"
                              />
                            </div>
                          ) : (
                            <div className="relative w-full h-full flex flex-col justify-center text-left bg-[#FAF4E5]/92 px-3 py-2.5 rounded-xl shadow-sm animate-page-enter overflow-y-auto">
                              <div className="flex items-center justify-between gap-1 mb-1">
                                <span className="text-[9.5px] tracking-[0.16em] text-[#9E3B2B] font-serif-tc font-bold">
                                  #0{idx + 1} · {sticker.category}
                                </span>
                                <span className="w-4 h-4 border border-[#A34232]/85 text-[#A34232] font-serif-tc text-[9px] font-bold flex items-center justify-center bg-[#FFFDF7] shrink-0">
                                  {sticker.seal}
                                </span>
                              </div>
                              <p className="font-serif-tc text-[11px] text-[#35261A] leading-relaxed">
                                {sticker.cultureNote}
                              </p>
                              <p className="text-[10px] text-[#3E5847] font-serif-tc leading-snug pt-1 mt-1 border-t border-[#593E2B]/15">
                                {sticker.pairingHint}
                              </p>
                            </div>
                          )}
                        </button>

                        <div className="mt-2 space-y-0.5">
                          <p className="text-[10px] tracking-[0.16em] text-[#7D664E] font-serif-tc">
                            0{idx + 1} · {sticker.hakkaTerm}
                          </p>
                          <div className="flex items-center justify-center gap-1">
                            <h4 className="font-serif-tc font-bold text-sm text-[#2C241E]">
                              {sticker.title}
                            </h4>
                            <span
                              aria-hidden="true"
                              className="w-3.5 h-3.5 border border-[#A34232]/80 text-[#A34232] font-serif-tc text-[8.5px] font-bold inline-flex items-center justify-center leading-none"
                            >
                              {sticker.seal}
                            </span>
                          </div>
                          <p className="text-[11px] text-[#5E4E3E] font-serif-tc">
                            {sticker.sub}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2.5 pt-1">
                {!hasStickerSheet && (
                  <button
                    type="button"
                    onClick={() => {
                      setRiceCakeModalOpen(false);
                      navigateOrMap(4);
                    }}
                    className="flex-1 py-2.5 border border-[#6B462B] bg-[#FAF4E8] hover:bg-[#EFE6D5] text-[#6B462B] font-serif-tc font-bold text-sm tracking-wider cursor-pointer transition-colors"
                  >
                    前往第四站手作米食
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setRiceCakeModalOpen(false)}
                  className="flex-1 py-2.5 bg-[#5C3A21] hover:bg-[#442A17] text-[#FAF5E8] font-serif-tc font-bold text-sm tracking-widest cursor-pointer transition-colors"
                >
                  收進手札
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 第五站典藏彈窗：姜阿新洋樓、金廣福公館 · 手繪建築明信片組 */}
      {postcardModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-[#1B120C]/78 backdrop-blur-[2px] flex items-center justify-center p-4"
          onClick={() => setPostcardModalOpen(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="collected-postcard-title"
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl bg-[#6B3F2E] p-2.5 shadow-2xl animate-page-enter max-h-[92vh] overflow-y-auto"
          >
            <div className="bg-[#FAF4E8] border-2 border-[#4B2B1E] p-5 sm:p-6 space-y-4">
              <div className="flex items-start justify-between gap-2 border-b border-[#6B3F2E]/25 pb-3">
                <div>
                  <p className="text-[11px] tracking-widest text-[#7D4532] font-serif-tc font-bold">
                    品味北埔 · 第五站歷史建築 · 手繪淡彩水墨明信片組
                  </p>
                  <h3
                    id="collected-postcard-title"
                    className="font-serif-tc text-xl font-black text-[#312119] mt-1"
                  >
                    {activePostcard.title}｜{activePostcard.editionTag}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setPostcardModalOpen(false)}
                  aria-label="關閉手繪明信片典藏視窗"
                  className="p-1 text-[#5A3E31] hover:text-[#9B3526] cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* 雙款手繪明信片切換列 + 翻面按鈕 */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  {ARCHIVE_POSTCARDS.map((card, idx) => {
                    const selected = idx === activePostcardIdx;
                    return (
                      <button
                        key={card.id}
                        type="button"
                        onClick={() => {
                          soundEngine.playPageTurn();
                          setActivePostcardIdx(idx);
                          setPostcardFlipped(false);
                        }}
                        className={`px-3.5 py-1.5 text-xs font-serif-tc font-bold border transition-colors cursor-pointer ${
                          selected
                            ? 'bg-[#7D4532] text-[#FAF4E8] border-[#7D4532]'
                            : 'bg-[#F3ECE0] text-[#4C3428] border-[#7D4532]/30 hover:border-[#7D4532]'
                        }`}
                      >
                        {idx === 0 ? '款一：' : '款二：'}
                        {card.title}
                      </button>
                    );
                  })}
                </div>

                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playPageTurn();
                    setPostcardFlipped((prev) => !prev);
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-serif-tc font-bold border border-[#7D4532]/40 bg-[#FFFDF8] hover:bg-[#EFE6D6] text-[#4B2B1E] cursor-pointer transition-colors"
                >
                  <RotateCw className="w-3.5 h-3.5" />
                  {postcardFlipped ? '翻回手繪正面' : '翻看郵戳背面'}
                </button>
              </div>

              {/* 明信片正／反面典藏鑑賞畫框 */}
              {!postcardFlipped ? (
                <div className="bg-[#FFFDF8] p-2.5 sm:p-3 border border-[#8E734B]/45 shadow-[0_12px_26px_-16px_rgba(44,28,18,0.42)] space-y-2.5">
                  <div className="relative aspect-[3/2] w-full overflow-hidden bg-[#EFE8D9] border border-[#8E734B]/25">
                    <img
                      src={activePostcard.image}
                      alt={activePostcard.alt}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2 px-1 text-xs font-serif-tc text-[#5A483A]">
                    <span className="font-bold text-[#312119]">
                      《{activePostcard.title}》手繪水墨典藏明信片
                    </span>
                    <span>{activePostcard.yearLine}</span>
                  </div>
                </div>
              ) : (
                <div className="bg-[#FDF9EF] p-5 sm:p-6 border border-[#8E734B]/50 shadow-[0_12px_26px_-16px_rgba(44,28,18,0.42)]">
                  <div className="grid grid-cols-1 sm:grid-cols-[1fr_150px] gap-5 items-stretch">
                    <div className="space-y-3 sm:pr-5 sm:border-r border-[#8E734B]/30">
                      <p className="font-serif-tc font-bold text-sm text-[#7D4532]">
                        {activePostcard.greeting}
                      </p>
                      <p className="font-serif-tc text-sm text-[#35271F] leading-loose">
                        {activePostcard.message}
                      </p>
                      <p className="text-[11px] font-serif-tc text-[#6F5D4E] pt-2">
                        —— {activePostcard.signature}
                      </p>
                    </div>
                    <div className="flex sm:flex-col items-center justify-between gap-3">
                      <div className="flex items-center gap-2.5 sm:self-end">
                        <div className="w-12 h-12 rounded-full border border-dashed border-[#A34232]/75 flex flex-col items-center justify-center text-[9px] font-serif-tc text-[#A34232] leading-tight -rotate-6">
                          <span>{activePostcard.postmarkTop}</span>
                          <span className="w-7 h-px bg-[#A34232]/50 my-0.5" />
                          <span>{activePostcard.postmarkBottom}</span>
                        </div>
                        <div className="w-12 h-14 border border-[#7D4532]/55 bg-[#F4EAD8] flex flex-col items-center justify-center">
                          <span className="text-[8px] font-serif-tc text-[#7D4532] tracking-widest">
                            北埔郵票
                          </span>
                          <span className="font-serif-tc text-lg font-black text-[#7D4532] leading-none mt-0.5">
                            {activePostcard.stampChar}
                          </span>
                        </div>
                      </div>
                      <div className="w-full space-y-2.5 pt-2">
                        <div className="h-px bg-[#8E734B]/35" />
                        <div className="h-px bg-[#8E734B]/35" />
                        <div className="h-px bg-[#8E734B]/35" />
                        <p className="text-[10px] font-mono tracking-widest text-[#7E6C5B] text-right">
                          BEIPU HERITAGE POST
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              <div className="flex flex-wrap items-center gap-2.5 pt-1">
                {!hasPostcards && (
                  <button
                    type="button"
                    onClick={() => {
                      setPostcardModalOpen(false);
                      navigateOrMap(5);
                    }}
                    className="flex-1 py-2.5 border border-[#7D4532] bg-[#FAF4E8] hover:bg-[#EFE6D5] text-[#7D4532] font-serif-tc font-bold text-sm tracking-wider cursor-pointer transition-colors"
                  >
                    前往第五站探索古蹟
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setPostcardModalOpen(false)}
                  className="flex-1 py-2.5 bg-[#6B3F2E] hover:bg-[#4F2D20] text-[#FAF5E8] font-serif-tc font-bold text-sm tracking-widest cursor-pointer transition-colors"
                >
                  收進手札
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 第六站典藏彈窗：鄧南光影像紀念館 · 復古底片膠捲鑰匙圈 */}
      {filmRollModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-[#14100E]/82 backdrop-blur-[2px] flex items-center justify-center p-4"
          onClick={() => setFilmRollModalOpen(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="collected-filmroll-title"
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl bg-[#2A221E] p-2.5 shadow-2xl animate-page-enter max-h-[92vh] overflow-y-auto"
          >
            <div className="bg-[#FAF5EA] border-2 border-[#1B1613] p-5 sm:p-6 space-y-4">
              <div className="flex items-start justify-between gap-2 border-b border-[#2A221E]/22 pb-3">
                <div>
                  <p className="text-[11px] tracking-widest text-[#922D48] font-serif-tc font-bold">
                    品味北埔 · 第六站鄧南光影像紀念館 · 35mm 復古底片膠捲典藏
                  </p>
                  <h3
                    id="collected-filmroll-title"
                    className="font-serif-tc text-xl font-black text-[#221D1A] mt-1"
                  >
                    復古底片造型鑰匙圈｜四格銀鹽老照片膠捲
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setFilmRollModalOpen(false)}
                  aria-label="關閉復古膠捲典藏視窗"
                  className="p-1 text-[#52463E] hover:text-[#922D48] cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* 35mm 復古金屬底片殼 ＋ 可收開式銀鹽膠捲條（支援直接拖曳拉開／捲回，或一鍵收開） */}
              <div className="p-4 sm:p-5 bg-[radial-gradient(ellipse_at_top,#FBF8F1_0%,#EFE7D8_76%,#E4D8C5_100%)] border border-[#8E734B]/35 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-serif-tc text-[#5F5040]">
                    <GripHorizontal className="w-3.5 h-3.5 text-[#922D48]" />
                    左右拖曳底片拉開或捲回底片殼，點選片格檢視影像
                  </span>
                  <button
                    type="button"
                    onClick={handleToggleFilmRoll}
                    className="px-3 py-1 text-xs font-serif-tc font-bold border border-[#922D48]/45 bg-[#FAF5EA] hover:bg-[#F1E4E7] text-[#922D48] cursor-pointer transition-colors whitespace-nowrap"
                  >
                    {isFilmExpanded ? '捲回收合膠捲 ◀' : '拉開展開膠捲 ▶'}
                  </button>
                </div>

                <div className="relative py-2 flex items-center justify-center">
                  <div className="relative w-full max-w-[590px] flex items-center justify-center">
                    {/* 左側：霧黑金屬 35mm 底片殼（壓在底片出口槽上方） */}
                    <div className="relative z-20 shrink-0 select-none pointer-events-none">
                      <img
                        src={ASSETS.dengFilmCanisterCutout}
                        alt="35mm 復古金屬底片殼鑰匙圈"
                        referrerPolicy="no-referrer"
                        draggable={false}
                        className="h-[118px] sm:h-[172px] w-auto object-contain drop-shadow-[0_12px_18px_rgba(32,22,14,0.32)]"
                      />
                    </div>

                    {/* 右側：從防漏光槽口可自由拉開／收合的 35mm 銀鹽底片條 */}
                    <div
                      onPointerDown={handleFilmPointerDown}
                      onPointerMove={handleFilmPointerMove}
                      onPointerUp={handleFilmPointerUp}
                      onPointerCancel={handleFilmPointerUp}
                      role="region"
                      aria-label="左右拖曳可收開式 35mm 復古銀鹽膠捲條"
                      className={`relative z-10 -ml-4 sm:-ml-6 mt-5 sm:mt-8 flex-1 min-w-0 max-w-[390px] overflow-hidden py-2 pr-1 select-none touch-none ${
                        isDraggingFilm ? 'cursor-grabbing' : 'cursor-grab'
                      }`}
                    >
                      <div
                        className={`flex items-center will-change-transform ${
                          isDraggingFilm ? '' : 'transition-transform duration-500 ease-out'
                        }`}
                        style={{
                          transform: `translateX(-${Math.max(0, 100 - filmPullPct) * 0.78}%)`,
                        }}
                      >
                        <div className="relative shrink-0 bg-gradient-to-b from-[#17110C] via-[#261C14] to-[#120D09] border-y border-[#654E37]/80 py-1 sm:py-1.5 pl-3 sm:pl-4 pr-1.5 sm:pr-2 shadow-[10px_14px_24px_-6px_rgba(24,18,12,0.55)]">
                          <div
                            aria-hidden="true"
                            className="absolute inset-y-0 left-0 w-4 sm:w-5 bg-gradient-to-r from-[#090705]/90 via-[#090705]/35 to-transparent pointer-events-none z-10"
                          />
                          <div
                            aria-hidden="true"
                            className="flex items-center justify-between gap-1.5 mb-1 px-0.5"
                          >
                            <span className="font-mono text-[6px] sm:text-[7px] text-[#E6C782] tracking-widest">
                              ▲ 01A
                            </span>
                            <div className="flex items-center gap-1 sm:gap-1.5">
                              {Array.from({ length: 8 }).map((_, idx) => (
                                <span
                                  key={`modal-top-perf-${idx}`}
                                  className="w-1.5 h-1 sm:w-2 sm:h-1.5 rounded-[1px] bg-[#EFE7D7]/95"
                                />
                              ))}
                            </div>
                            <span className="font-mono text-[6px] sm:text-[7px] text-[#E6C782] tracking-widest">
                              DENG 400TX
                            </span>
                          </div>

                          <div className="flex items-center gap-1 sm:gap-1.5">
                            {ARCHIVE_FILM_ROLL.map((frame, idx) => {
                              const selected = idx === activeFilmIdx;
                              return (
                                <button
                                  key={frame.id}
                                  type="button"
                                  onClick={() => handleSelectFilmFrame(idx)}
                                  aria-label={`檢視底片 ${frame.frameNo}：${frame.title}`}
                                  className={`group relative w-[44px] h-[34px] sm:w-[70px] sm:h-[52px] shrink-0 overflow-hidden bg-[#0B0907] border transition-all cursor-pointer ${
                                    selected
                                      ? 'border-[#E8C882] ring-2 ring-[#E8C882]/55'
                                      : 'border-[#4D3D2E] hover:border-[#C8A76B]'
                                  }`}
                                >
                                  <img
                                    src={frame.image}
                                    alt={frame.title}
                                    referrerPolicy="no-referrer"
                                    draggable={false}
                                    className={`w-full h-full object-cover ${
                                      selected
                                        ? 'sepia-[.14] contrast-105'
                                        : 'grayscale opacity-80 group-hover:opacity-100'
                                    }`}
                                  />
                                  <span className="hidden sm:inline-block absolute top-0.5 left-0.5 px-1 bg-[#140F0C]/78 font-mono text-[7px] text-[#E8C882]">
                                    {frame.frameNo}
                                  </span>
                                </button>
                              );
                            })}
                          </div>

                          <div
                            aria-hidden="true"
                            className="flex items-center justify-between gap-1.5 mt-1 px-0.5"
                          >
                            <span className="font-mono text-[6px] sm:text-[7px] text-[#D7B26E] tracking-wider">
                              BEIPU 135 · SILVER GELATIN
                            </span>
                            <div className="flex items-center gap-1 sm:gap-1.5">
                              {Array.from({ length: 8 }).map((_, idx) => (
                                <span
                                  key={`modal-bot-perf-${idx}`}
                                  className="w-1.5 h-1 sm:w-2 sm:h-1.5 rounded-[1px] bg-[#EFE7D7]/95"
                                />
                              ))}
                            </div>
                            <span className="font-mono text-[6px] sm:text-[7px] text-[#D7B26E] tracking-widest">
                              04A ▲
                            </span>
                          </div>
                        </div>

                        {/* 35mm 弧形膠捲片頭拉舌（點擊亦可直接拉開／收合） */}
                        <button
                          type="button"
                          onClick={() => {
                            if (filmDragRef.current.moved) return;
                            handleToggleFilmRoll();
                          }}
                          aria-label={isFilmExpanded ? '收合膠捲' : '拉開膠捲'}
                          className="relative w-5 sm:w-8 h-[56px] sm:h-[88px] shrink-0 cursor-pointer focus-visible:outline-none"
                        >
                          <svg
                            viewBox="0 0 38 102"
                            className="w-full h-full drop-shadow-[5px_8px_12px_rgba(24,18,12,0.4)]"
                            fill="none"
                          >
                            <defs>
                              <linearGradient id="modalFilmTongueBase" x1="0" y1="0" x2="1" y2="1">
                                <stop offset="0%" stopColor="#2A2017" />
                                <stop offset="55%" stopColor="#1A130E" />
                                <stop offset="100%" stopColor="#120D09" />
                              </linearGradient>
                              <linearGradient id="modalFilmTongueBrass" x1="0" y1="0" x2="1" y2="1">
                                <stop offset="0%" stopColor="#F5DFA9" />
                                <stop offset="45%" stopColor="#C29650" />
                                <stop offset="100%" stopColor="#6B4D1E" />
                              </linearGradient>
                            </defs>
                            <path
                              d="M0 1 H13 C23 1 28 10 31 26 L35 47 C37 57 32 69 25 75 C19 80 17 90 11 101 H0 Z"
                              fill="url(#modalFilmTongueBase)"
                              stroke="#654E37"
                              strokeWidth="1.2"
                            />
                            <circle
                              cx="16"
                              cy="51"
                              r="6.2"
                              fill="#EFE7D8"
                              stroke="url(#modalFilmTongueBrass)"
                              strokeWidth="2.8"
                            />
                          </svg>
                        </button>

                        {!isFilmExpanded && (
                          <span className="ml-2 shrink-0 font-serif-tc text-[11px] font-bold tracking-[0.12em] text-[#7D3225] bg-[#FAF4E6]/92 border border-[#7D3225]/35 px-2 py-1 shadow-xs animate-pulse pointer-events-none whitespace-nowrap">
                            向右拉開膠捲 →
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* 暗房檢片燈箱放大鑑賞 */}
              <div className="bg-[#181412] border border-[#3C322A] p-4 sm:p-5 text-[#F5EFE4]">
                <div className="grid grid-cols-1 sm:grid-cols-[200px_1fr] gap-4 items-center">
                  <div className="bg-[#FAF5EB] p-2 shadow-md">
                    <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#100D0B]">
                      <img
                        src={activeFilmFrame.image}
                        alt={`${activeFilmFrame.title} 銀鹽老照片`}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover sepia-[.1] contrast-[1.04]"
                      />
                      <span className="absolute bottom-1.5 right-1.5 px-1.5 py-0.5 bg-[#16120F]/80 font-mono text-[10px] text-[#E6C786]">
                        {activeFilmFrame.frameNo} · {activeFilmFrame.year}
                      </span>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-[10px] tracking-[0.2em] text-[#D7BA83]">
                        LIGHT TABLE · FRAME {activeFilmFrame.frameNo} / 04A
                      </span>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            soundEngine.playFilmWinderTick();
                            setActiveFilmIdx(
                              (prev) =>
                                (prev - 1 + ARCHIVE_FILM_ROLL.length) %
                                ARCHIVE_FILM_ROLL.length
                            );
                            setFilmPullPct(100);
                          }}
                          aria-label="上一格底片"
                          className="w-7 h-7 border border-[#F4EFE4]/25 hover:border-[#DFBE7B] text-[#E7DEC9] flex items-center justify-center cursor-pointer transition-colors"
                        >
                          <ChevronLeft className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            soundEngine.playFilmWinderTick();
                            setActiveFilmIdx(
                              (prev) => (prev + 1) % ARCHIVE_FILM_ROLL.length
                            );
                            setFilmPullPct(100);
                          }}
                          aria-label="下一格底片"
                          className="w-7 h-7 border border-[#F4EFE4]/25 hover:border-[#DFBE7B] text-[#E7DEC9] flex items-center justify-center cursor-pointer transition-colors"
                        >
                          <ChevronRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    <div>
                      <h4 className="font-serif-tc font-bold text-base sm:text-lg text-[#FFFDF8]">
                        《{activeFilmFrame.title}》
                      </h4>
                      <p className="text-[11px] font-mono text-[#B7AB9C] mt-0.5">
                        {activeFilmFrame.year} · {activeFilmFrame.location} ·{' '}
                        {activeFilmFrame.cameraSpec}
                      </p>
                    </div>

                    <p className="font-serif-tc text-xs sm:text-sm text-[#DDD3C3] leading-relaxed">
                      {activeFilmFrame.note}
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2.5 pt-1">
                {!hasFilmRoll && (
                  <button
                    type="button"
                    onClick={() => {
                      setFilmRollModalOpen(false);
                      navigateOrMap(6);
                    }}
                    className="flex-1 py-2.5 border border-[#922D48] bg-[#FAF5EA] hover:bg-[#F2E6EA] text-[#922D48] font-serif-tc font-bold text-sm tracking-wider cursor-pointer transition-colors"
                  >
                    前往第六站體驗拍攝
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setFilmRollModalOpen(false)}
                  className="flex-1 py-2.5 bg-[#2A221E] hover:bg-[#1B1613] text-[#FAF5E8] font-serif-tc font-bold text-sm tracking-widest cursor-pointer transition-colors"
                >
                  收進手札
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
