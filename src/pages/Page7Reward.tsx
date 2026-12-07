import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  Check,
  Lock,
  Plus,
  RotateCcw,
  Sparkles,
  Unlock,
} from 'lucide-react';
import { ASSETS } from '../data/assets';
import { COASTER_PHRASES, COASTER_THEMES } from '../data/coasterPhrases';
import {
  CHARACTER_PROFILES,
  CharacterId,
  HAKKA_RICE_CAKES,
  StationId,
} from '../data/gameContent';
import { GameProgressState } from '../types';
import { VintageFortuneSlipMini } from '../components/VintageFortuneSlipMini';
import { soundEngine } from '../utils/sound';

interface Page7RewardProps {
  state: GameProgressState;
  onUnlockReward: () => void;
  onNextPage: () => void;
}

const CHARACTER_PORTRAITS: Record<CharacterId, string> = {
  ruozhang: ASSETS.charRuozhang,
  ruoli: ASSETS.charRuoli,
  huangmu: ASSETS.charHuangmu,
  huangfu: ASSETS.charHuangfu,
  qiuying: ASSETS.charQiuying,
};

interface KeepsakeSlotMeta {
  stationId: StationId;
  slotNo: string;
  stationShort: string;
  stationFull: string;
  rewardTitle: string;
  shortTitle: string;
  personalSummary: string;
  earned: boolean;
  /** 放入木箱時橫放貼合箱身的自然角度（直式卡片與籤詩改為橫放，保持原尺寸與立體感） */
  chestLayAngle: number;
}

/** 依放入順序（第 1 件至第 6 件）在木箱藍染布面中央逐層堆疊的位置、微調傾角與高度陰影 */
const CHEST_STACK_LAYERS: {
  left: number;
  top: number;
  jitter: number;
  shadowClass: string;
}[] = [
  {
    left: 43.5,
    top: 55.5,
    jitter: -3,
    shadowClass: 'drop-shadow-[0_5px_7px_rgba(8,14,22,0.5)]',
  },
  {
    left: 58.5,
    top: 47,
    jitter: 4,
    shadowClass: 'drop-shadow-[0_7px_10px_rgba(8,14,22,0.54)]',
  },
  {
    left: 51,
    top: 52.5,
    jitter: -2,
    shadowClass: 'drop-shadow-[0_10px_14px_rgba(6,10,16,0.58)]',
  },
  {
    left: 45.5,
    top: 56.5,
    jitter: 5,
    shadowClass: 'drop-shadow-[0_12px_17px_rgba(6,10,16,0.62)]',
  },
  {
    left: 57.5,
    top: 49.5,
    jitter: -4,
    shadowClass: 'drop-shadow-[0_14px_20px_rgba(6,10,16,0.66)]',
  },
  {
    left: 51.5,
    top: 49.5,
    jitter: 2,
    shadowClass: 'drop-shadow-[0_17px_24px_rgba(5,9,14,0.72)]',
  },
];

/** 精準貼合手繪大木盒四面內壁的裁切多邊形，確保箱內物品被木牆自然包覆、絕不超出箱外 */
const CHEST_INNER_CLIP_PATH =
  'polygon(16.5% 42.5%, 67.8% 20.5%, 89.5% 48.2%, 33.5% 77.6%)';

export const Page7Reward: React.FC<Page7RewardProps> = ({
  state,
  onUnlockReward,
  onNextPage,
}) => {
  const {
    completedStations,
    characterResult,
    collectedFortune,
    customCoaster,
    votedRiceCakeId,
    rewardUnlocked,
  } = state;

  // 記錄已點擊放入木箱的物品（依點擊順序儲存）
  const [packedOrder, setPackedOrder] = useState<StationId[]>([]);
  const [activeStationId, setActiveStationId] = useState<StationId | null>(
    null
  );
  const [isAutoPacking, setIsAutoPacking] = useState(false);
  const [isClosingSoon, setIsClosingSoon] = useState(false);
  const [lidClosedAfterPacking, setLidClosedAfterPacking] = useState(false);

  const timersRef = useRef<number[]>([]);
  const chestHeroRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    return () => {
      timersRef.current.forEach((id) => window.clearTimeout(id));
      timersRef.current = [];
    };
  }, []);

  const clearTimers = () => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
    setIsAutoPacking(false);
    setIsClosingSoon(false);
  };

  const selectedPhrase =
    COASTER_PHRASES.find((p) => p.id === customCoaster.phraseId) ||
    COASTER_PHRASES[0];
  const selectedTheme =
    COASTER_THEMES.find((t) => t.id === customCoaster.themeId) ||
    COASTER_THEMES[0];
  const matchedProfile =
    CHARACTER_PROFILES[characterResult ?? 'ruozhang'] ||
    CHARACTER_PROFILES.ruozhang;
  const matchedPortrait =
    CHARACTER_PORTRAITS[characterResult ?? 'ruozhang'] || ASSETS.charRuozhang;
  const votedRiceCake = HAKKA_RICE_CAKES.find((r) => r.id === votedRiceCakeId);

  const slots: KeepsakeSlotMeta[] = useMemo(
    () => [
      {
        stationId: 1,
        slotNo: '第一件',
        stationShort: '龍瑛宗文學館',
        stationFull: '第一站・龍瑛宗文學館',
        rewardTitle: `〈黃家〉角色卡 · ${matchedProfile.name}`,
        shortTitle: `${matchedProfile.name}角色卡`,
        personalSummary: characterResult
          ? `你的文學分身為「${matchedProfile.name}（${matchedProfile.archetypeTitle}）」，收存書房裡的時代心聲。`
          : '完成第一站〈黃家〉情境測驗後，將換上你的專屬文學人物角色卡。',
        earned: completedStations.includes(1) || Boolean(characterResult),
        chestLayAngle: -78,
      },
      {
        stationId: 2,
        slotNo: '第二件',
        stationShort: '北埔慈天宮',
        stationFull: '第二站・北埔慈天宮',
        rewardTitle: collectedFortune
          ? `慈天宮祈福籤 · ${collectedFortune.slip.title}`
          : '慈天宮雕版祈福籤',
        shortTitle: collectedFortune
          ? collectedFortune.slip.title
          : '慈天宮祈福籤',
        personalSummary: collectedFortune
          ? `所求「${collectedFortune.topicLabel}」得${collectedFortune.slip.number}〈${collectedFortune.slip.title}〉${collectedFortune.slip.luckLevel ? `（${collectedFortune.slip.luckLevel}）` : ''}，伴隨古早味木刻雕版祝福入匣。`
          : '完成第二站搖籤祈願後，將收入你親手求得的慈天宮古早味雕版祝福籤卡。',
        earned: completedStations.includes(2) || Boolean(collectedFortune),
        chestLayAngle: -74,
      },
      {
        stationId: 3,
        slotNo: '第三件',
        stationShort: '三十九號擂茶',
        stationFull: '第三站・三十九號北埔擂茶',
        rewardTitle: `文學陶瓷杯墊 · ${selectedPhrase.phrase}`,
        shortTitle: '客製文學杯墊',
        personalSummary: `選用「${selectedTheme.name}」釉色與〈${selectedPhrase.workTitle.replace(/^龍瑛宗/, '')}〉詞句，落款「${customCoaster.customName.trim() || '時光旅人'}」。`,
        earned: completedStations.includes(3) || customCoaster.confirmed,
        chestLayAngle: -14,
      },
      {
        stationId: 4,
        slotNo: '第四件',
        stationShort: '鄒記菜包',
        stationFull: '第四站・鄒記菜包',
        rewardTitle: '北埔客家米食造型大貼紙簿',
        shortTitle: '客家米食貼紙簿',
        personalSummary: votedRiceCake
          ? `收錄豬籠粄、紅龜粄、水粄與柿餅等客家味覺貼紙，並標記你最愛的「${votedRiceCake.name}」。`
          : '收錄豬籠粄、紅龜粄、傳統水粄、石柿餅等六款北埔客家米食手繪貼紙。',
        earned: completedStations.includes(4) || Boolean(votedRiceCakeId),
        chestLayAngle: -18,
      },
      {
        stationId: 5,
        slotNo: '第五件',
        stationShort: '姜阿新 × 金廣福',
        stationFull: '第五站・姜阿新洋樓＆金廣福公館',
        rewardTitle: '雙古蹟手繪水墨明信片組',
        shortTitle: '雙古蹟明信片組',
        personalSummary:
          '珍藏「姜阿新洋樓・茶金歲月」與「金廣福公館・道光開庄」兩款淡彩水墨明信片。',
        earned: completedStations.includes(5),
        chestLayAngle: -15,
      },
      {
        stationId: 6,
        slotNo: '第六件',
        stationShort: '鄧南光影像館',
        stationFull: '第六站・鄧南光影像紀念館',
        rewardTitle: '復古底片膠捲鑰匙圈',
        shortTitle: '復古底片鑰匙圈',
        personalSummary:
          '內藏北埔雨巷、採茶山嵐與老街童影四格黑白定格，將 1940 年代的光影記憶鎖入木箱。',
        earned: completedStations.includes(6) || state.photoCaptured,
        chestLayAngle: -20,
      },
    ],
    [
      characterResult,
      collectedFortune,
      completedStations,
      customCoaster.confirmed,
      customCoaster.customName,
      matchedProfile.archetypeTitle,
      matchedProfile.name,
      selectedPhrase.phrase,
      selectedPhrase.workTitle,
      selectedTheme.name,
      state.photoCaptured,
      votedRiceCake,
      votedRiceCakeId,
    ]
  );

  const slotById = useMemo(() => {
    const map = {} as Record<StationId, KeepsakeSlotMeta>;
    slots.forEach((s) => {
      map[s.stationId] = s;
    });
    return map;
  }, [slots]);

  const allPacked = packedOrder.length === 6;
  const chestIsPhysicallyOpen = rewardUnlocked && !lidClosedAfterPacking;

  /** 當第六件物品也放進木箱後，稍停讓玩家欣賞完整收藏，再自動闔上木箱蓋 */
  const scheduleAutoCloseLid = () => {
    setIsClosingSoon(true);
    const closeTimer = window.setTimeout(() => {
      soundEngine.playWoodenChestOpen();
      setIsClosingSoon(false);
      setLidClosedAfterPacking(true);
      chestHeroRef.current?.scrollIntoView({
        behavior: 'smooth',
        block: 'center',
      });
    }, 1200);
    timersRef.current.push(closeTimer);
  };

  const handleOpenChest = () => {
    clearTimers();
    soundEngine.playWoodenChestOpen();
    if (!rewardUnlocked) {
      onUnlockReward();
    }
    setLidClosedAfterPacking(false);
  };

  /** 點選小獎勵：未入箱則原尺寸放入，已入箱則直接取出（點擊箱內物品或下方卡片皆可取出） */
  const handleSelectKeepsake = (stationId: StationId) => {
    if (isAutoPacking || lidClosedAfterPacking) return;

    if (packedOrder.includes(stationId)) {
      clearTimers();
      soundEngine.playPageTurn();
      const remaining = packedOrder.filter((id) => id !== stationId);
      setPackedOrder(remaining);
      setActiveStationId(
        remaining.length > 0 ? remaining[remaining.length - 1] : null
      );
      return;
    }

    if (isClosingSoon) return;

    const nextOrder = [...packedOrder, stationId];
    setPackedOrder(nextOrder);
    setActiveStationId(stationId);

    if (nextOrder.length === 6) {
      soundEngine.playUnlockChime();
      scheduleAutoCloseLid();
    } else {
      soundEngine.playPageTurn();
    }
  };

  const handleRemoveItem = (stationId: StationId) => {
    clearTimers();
    soundEngine.playPageTurn();
    setLidClosedAfterPacking(false);
    setPackedOrder((prev) => {
      const remaining = prev.filter((id) => id !== stationId);
      setActiveStationId(
        remaining.length > 0 ? remaining[remaining.length - 1] : null
      );
      return remaining;
    });
  };

  const handlePackAll = () => {
    clearTimers();
    setLidClosedAfterPacking(false);
    const remaining: StationId[] = ([1, 2, 3, 4, 5, 6] as StationId[]).filter(
      (id) => !packedOrder.includes(id)
    );
    if (remaining.length === 0) {
      scheduleAutoCloseLid();
      return;
    }

    setIsAutoPacking(true);
    remaining.forEach((stationId, idx) => {
      const timerId = window.setTimeout(() => {
        setPackedOrder((prev) =>
          prev.includes(stationId) ? prev : [...prev, stationId]
        );
        setActiveStationId(stationId);
        if (idx === remaining.length - 1) {
          soundEngine.playUnlockChime();
          setIsAutoPacking(false);
          scheduleAutoCloseLid();
        } else {
          soundEngine.playPageTurn();
        }
      }, idx * 175);
      timersRef.current.push(timerId);
    });
  };

  const handleUnpackAll = () => {
    clearTimers();
    soundEngine.playPageTurn();
    setPackedOrder([]);
    setActiveStationId(null);
    setLidClosedAfterPacking(false);
  };

  const inspectedSlot = activeStationId ? slotById[activeStationId] : null;
  const inspectedRank = activeStationId
    ? packedOrder.indexOf(activeStationId) + 1
    : 0;

  const isLightCoasterGlaze =
    selectedTheme.id === 'celadon' || selectedTheme.id === 'paleYellow';

  // 配合加大後的實體厚陶瓷杯墊，字級依字數精算並強制單行，絕不跳行
  const coasterPhraseFontClass =
    selectedPhrase.phrase.length >= 7
      ? 'text-[9px] sm:text-[10.5px] tracking-normal'
      : selectedPhrase.phrase.length >= 5
        ? 'text-[11px] sm:text-[12.5px] tracking-[0.04em]'
        : 'text-[13px] sm:text-[14.5px] tracking-[0.1em]';

  /** 六大關卡小獎勵實體原件（加大份量並刻畫真實紙張、陶瓷厚度與光影立體感；盒內外 1:1 完全一致） */
  const renderKeepsakeVisual = (stationId: StationId, inChest = false) => {
    const hoverMotion = inChest
      ? ''
      : 'transition-transform duration-300 group-hover:rotate-0 group-hover:scale-[1.04]';

    switch (stationId) {
      case 1:
        return (
          <div
            className={`relative w-[96px] sm:w-[108px] aspect-[3/4] bg-[#F7F1E3] p-[5px] border border-[#C9AA72] shadow-[1px_1px_0_#D8C6A3,0_7px_15px_rgba(8,12,18,0.46)] ${
              inChest ? '' : '-rotate-2'
            } ${hoverMotion}`}
          >
            {/* 厚磅卡紙上方自然微光 */}
            <div
              aria-hidden="true"
              className="absolute inset-0 pointer-events-none z-10"
              style={{
                background:
                  'linear-gradient(135deg, rgba(255,255,255,0.3) 0%, rgba(255,255,255,0.04) 42%, transparent 65%, rgba(45,30,15,0.1) 100%)',
                boxShadow: 'inset 0 1px 0 rgba(255,252,244,0.85)',
              }}
            />
            <div className="relative w-full h-[77%] overflow-hidden border border-[#C9B38C]/70 shadow-[inset_0_1px_3px_rgba(0,0,0,0.28)]">
              <img
                src={matchedPortrait}
                alt={`〈黃家〉角色卡：${matchedProfile.name}`}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover object-top"
              />
            </div>
            <div className="pt-1.5 flex items-center justify-between px-0.5">
              <span className="font-serif-tc text-[10.5px] sm:text-[11.5px] font-bold text-[#2C241B] tracking-wider leading-none whitespace-nowrap">
                {matchedProfile.name}
              </span>
              <span className="w-4 h-4 bg-[#A34232] text-[#FAF5E8] font-serif-tc text-[8.5px] font-bold flex items-center justify-center leading-none shrink-0 shadow-xs">
                {matchedProfile.sealLabel.slice(0, 1)}
              </span>
            </div>
          </div>
        );

      case 2:
        return (
          <VintageFortuneSlipMini
            slipNumber={collectedFortune?.slip.number}
            slipTitle={collectedFortune?.slip.title}
            luckLevel={collectedFortune?.slip.luckLevel}
            size="lg"
            className={`${inChest ? '' : 'rotate-2'} ${hoverMotion}`}
          />
        );

      case 3:
        return (
          <div
            className={`relative w-[116px] h-[116px] sm:w-[130px] sm:h-[130px] ${hoverMotion}`}
          >
            {/* 底層：止滑軟木底座厚度與貼地陰影 */}
            <div
              aria-hidden="true"
              className="absolute inset-0 rounded-full translate-y-[7px] translate-x-[2px] shadow-[0_10px_18px_rgba(6,10,18,0.68),0_3px_5px_rgba(6,10,18,0.54)]"
              style={{
                background:
                  'linear-gradient(148deg, #98714B 0%, #6D4C2F 56%, #452D19 100%)',
              }}
            />
            {/* 中層：約 6mm 素燒陶土側壁立體厚度 */}
            <div
              aria-hidden="true"
              className="absolute inset-0 rounded-full translate-y-[4px] translate-x-[1px] border border-[#7E664B]/45"
              style={{
                background:
                  'linear-gradient(135deg, #F0E4CE 0%, #C7B294 46%, #836A4E 100%)',
              }}
            />
            {/* 頂層：手工釉面陶瓷杯墊正面 */}
            <div
              className="relative w-full h-full rounded-full p-[3.5px] border border-[#E5D7BE]/80"
              style={{
                background:
                  'linear-gradient(135deg, #FAF1E2 0%, #C7AE8D 50%, #6F543A 100%)',
                boxShadow:
                  'inset 0 1.5px 2px rgba(255,255,255,0.7), inset 0 -2px 3px rgba(38,24,12,0.38)',
              }}
            >
              <div
                className="relative w-full h-full rounded-full overflow-hidden flex flex-col items-center justify-center text-center px-2"
                style={{
                  background: `radial-gradient(circle at 34% 28%, ${selectedTheme.bgCenterHex} 0%, ${selectedTheme.bgEdgeHex} 100%)`,
                  boxShadow:
                    'inset 0 2px 6px rgba(255,255,255,0.28), inset 0 -4px 8px rgba(18,12,6,0.28)',
                }}
              >
                <img
                  src={ASSETS.coasterBeipuInkRing}
                  alt=""
                  aria-hidden="true"
                  referrerPolicy="no-referrer"
                  className={`absolute inset-0 w-full h-full object-cover rounded-full pointer-events-none ${
                    isLightCoasterGlaze
                      ? 'mix-blend-multiply opacity-75'
                      : 'invert sepia-[0.4] mix-blend-screen opacity-60'
                  }`}
                />
                {/* 陶瓷釉面斜向柔光反射 */}
                <div
                  aria-hidden="true"
                  className="absolute inset-0 rounded-full pointer-events-none"
                  style={{
                    background:
                      'linear-gradient(130deg, rgba(255,255,255,0.34) 0%, rgba(255,255,255,0.08) 32%, transparent 56%, rgba(16,10,4,0.16) 100%)',
                  }}
                />
                <span
                  className={`relative z-10 font-serif-tc font-bold leading-none whitespace-nowrap ${coasterPhraseFontClass}`}
                  style={{ color: selectedTheme.textColor }}
                >
                  {selectedPhrase.phrase}
                </span>
                <span
                  className="relative z-10 mt-1.5 w-4 h-4 text-[8px] font-serif-tc font-bold flex items-center justify-center shrink-0 shadow-xs"
                  style={{
                    backgroundColor: selectedTheme.accentColor,
                    color: selectedTheme.sealTextColor,
                  }}
                >
                  {customCoaster.customName.trim()
                    ? customCoaster.customName.trim().slice(0, 1)
                    : '埔'}
                </span>
              </div>
            </div>
          </div>
        );

      case 4:
        return (
          <div
            className={`relative w-[132px] sm:w-[148px] rounded-[9px] border border-[#C8B99D] bg-[#E8E2D2] shadow-[0_4px_10px_rgba(8,12,18,0.38)] overflow-hidden ${
              inChest ? '' : '-rotate-1'
            } ${hoverMotion}`}
            style={{
              backgroundImage:
                'radial-gradient(rgba(122, 102, 76, 0.24) 0.7px, transparent 0.7px)',
              backgroundSize: '7px 7px',
            }}
          >
            {/* 與鄒記菜包一致的實體薄款離型紙貼紙頁吊卡封頭（含橢圓吊孔與虛線撕口） */}
            <div className="relative bg-[#F5EFE0]/95 px-2 pt-2.5 pb-1 border-b border-dashed border-[#B7A585]/85 flex items-center justify-between gap-1">
              <span
                aria-hidden="true"
                className="w-4 h-1 rounded-full bg-[#DCD4C2] border border-[#B5A486] absolute left-1/2 -translate-x-1/2 top-1"
              />
              <span className="font-serif-tc text-[6.5px] font-bold text-[#9E3B2B] leading-none whitespace-nowrap">
                北埔鄒記老舖
              </span>
              <span className="font-mono text-[5.5px] tracking-wider text-[#6F5E4B] leading-none whitespace-nowrap">
                6 PCS
              </span>
            </div>
            {/* 六款去背模切和紙薄貼紙（3×2 原樣排列於離型紙底板上） */}
            <div className="grid grid-cols-3 gap-1 px-1.5 py-2">
              <img
                src={ASSETS.stickerCaibao}
                alt="客家菜包模切和紙貼紙"
                referrerPolicy="no-referrer"
                className="w-9 h-9 sm:w-10 sm:h-10 mx-auto object-contain -rotate-3 drop-shadow-[0_1.5px_2px_rgba(53,35,21,0.28)]"
              />
              <img
                src={ASSETS.stickerHongguiban}
                alt="紅龜粄模切和紙貼紙"
                referrerPolicy="no-referrer"
                className="w-9 h-9 sm:w-10 sm:h-10 mx-auto object-contain rotate-2 drop-shadow-[0_1.5px_2px_rgba(53,35,21,0.28)]"
              />
              <img
                src={ASSETS.stickerShuiban}
                alt="傳統水粄模切和紙貼紙"
                referrerPolicy="no-referrer"
                className="w-9 h-9 sm:w-10 sm:h-10 mx-auto object-contain -rotate-2 drop-shadow-[0_1.5px_2px_rgba(53,35,21,0.28)]"
              />
              <img
                src={ASSETS.stickerPersimmon}
                alt="石柿餅模切和紙貼紙"
                referrerPolicy="no-referrer"
                className="w-9 h-9 sm:w-10 sm:h-10 mx-auto object-contain rotate-3 drop-shadow-[0_1.5px_2px_rgba(53,35,21,0.28)]"
              />
              <img
                src={ASSETS.stickerStirfry}
                alt="客家小炒模切和紙貼紙"
                referrerPolicy="no-referrer"
                className="w-9 h-9 sm:w-10 sm:h-10 mx-auto object-contain -rotate-2 drop-shadow-[0_1.5px_2px_rgba(53,35,21,0.28)]"
              />
              <img
                src={ASSETS.stickerMochi}
                alt="手工麻糬模切和紙貼紙"
                referrerPolicy="no-referrer"
                className="w-9 h-9 sm:w-10 sm:h-10 mx-auto object-contain rotate-2 drop-shadow-[0_1.5px_2px_rgba(53,35,21,0.28)]"
              />
            </div>
          </div>
        );

      case 5:
        return (
          <div
            className={`relative w-[136px] sm:w-[156px] h-[102px] sm:h-[116px] flex items-center justify-center ${hoverMotion}`}
          >
            {/* 底層水彩棉紙明信片：金廣福公館 */}
            <div className="absolute w-[114px] sm:w-[132px] aspect-[3/2] bg-[#FAF5E8] p-[5px] border border-[#D4C09A] shadow-[1px_1px_0_#D8C8A8,0_5px_12px_rgba(8,12,18,0.42)] -rotate-6 -translate-x-2.5 -translate-y-1.5">
              <div
                aria-hidden="true"
                className="absolute inset-0 pointer-events-none z-10"
                style={{
                  boxShadow: 'inset 0 1px 0 rgba(255,253,245,0.88)',
                }}
              />
              <img
                src={ASSETS.postcardJinguangfuHanddrawn}
                alt="金廣福公館手繪明信片"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover border border-[#CBB894]/45"
              />
            </div>
            {/* 上層水彩棉紙明信片：姜阿新洋樓 */}
            <div className="relative z-10 w-[114px] sm:w-[132px] aspect-[3/2] bg-[#FAF5E8] p-[5px] border border-[#D4C09A] shadow-[1px_1.5px_0_#D2C09E,0_7px_15px_rgba(8,12,18,0.48)] rotate-3 translate-x-2.5 translate-y-2">
              <div
                aria-hidden="true"
                className="absolute inset-0 pointer-events-none z-10"
                style={{
                  background:
                    'linear-gradient(132deg, rgba(255,255,255,0.24) 0%, transparent 48%, rgba(45,30,15,0.08) 100%)',
                  boxShadow: 'inset 0 1px 0 rgba(255,253,245,0.9)',
                }}
              />
              <img
                src={ASSETS.postcardJiangHanddrawn}
                alt="姜阿新洋樓手繪明信片"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover border border-[#CBB894]/45"
              />
            </div>
          </div>
        );

      case 6:
        return (
          <div
            className={`relative w-[124px] sm:w-[144px] h-[108px] sm:h-[122px] flex items-center justify-center ${hoverMotion}`}
          >
            <img
              src={ASSETS.dengFilmCanisterCutout}
              alt="鄧南光復古底片膠捲鑰匙圈"
              referrerPolicy="no-referrer"
              className="w-full h-full object-contain drop-shadow-[0_3px_3px_rgba(6,10,16,0.58)] drop-shadow-[0_12px_18px_rgba(6,10,16,0.66)]"
            />
          </div>
        );
    }
  };

  return (
    <div className="animate-page-enter space-y-6">
      <div className="text-center max-w-2xl mx-auto space-y-2">
        <p className="text-xs tracking-[0.26em] text-[#4A6352] font-serif-tc font-semibold">
          終章典藏大獎 · 北埔客家樟木寶箱
        </p>
        <h2 className="font-serif-tc text-2xl sm:text-3xl font-bold text-[#2C3332] text-balance">
          北埔客家雕花典藏木箱
        </h2>
        <p className="text-xs sm:text-sm text-[#4F4336] font-serif-tc leading-relaxed">
          以台灣樟木精雕油桐花、東方美人茶枝與古厝窗櫺紋，內襯整片客家藍染油桐花布，開放式大空間完整收納六大關卡的小獎勵。
        </p>
      </div>

      {/* 單一焦點舞台：北埔客家典藏木箱 */}
      <div className="max-w-3xl mx-auto xuan-paper archive-frame p-4 sm:p-7 space-y-6">
        {/* 上半部：無隔板開放式手繪樟木大寶箱（物品放入後維持原尺寸與立體感） */}
        <div
          ref={chestHeroRef}
          role={!chestIsPhysicallyOpen ? 'button' : undefined}
          tabIndex={!chestIsPhysicallyOpen ? 0 : undefined}
          onClick={!chestIsPhysicallyOpen ? handleOpenChest : undefined}
          onKeyDown={
            !chestIsPhysicallyOpen
              ? (e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    handleOpenChest();
                  }
                }
              : undefined
          }
          aria-label={
            chestIsPhysicallyOpen
              ? '已掀蓋的北埔客家雕花樟木典藏寶箱，內部鋪設整片客家藍染油桐花布'
              : lidClosedAfterPacking
                ? '六件小獎勵已妥善收入並自動闔上的北埔客家樟木寶箱，點擊可再次開箱檢視'
                : '點擊開啟雕有油桐花與古銅蝴蝶鎖扣的北埔客家樟木典藏寶箱'
          }
          className={`relative w-full aspect-[4/3] overflow-hidden border border-[#593E2B]/32 bg-[#F5EFE2] shadow-[0_18px_36px_-18px_rgba(44,31,18,0.38)] ${
            !chestIsPhysicallyOpen
              ? 'cursor-pointer group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A34232]'
              : ''
          }`}
        >
          {/* 開盒或封存完成的柔和暖金燈暈 */}
          <div
            aria-hidden="true"
            className={`absolute inset-0 bg-[radial-gradient(circle_at_50%_45%,rgba(235,196,120,0.28),transparent_68%)] transition-opacity duration-700 pointer-events-none z-20 ${
              chestIsPhysicallyOpen || lidClosedAfterPacking
                ? 'opacity-100'
                : 'opacity-0'
            }`}
          />

          {/* 閉匣態（初始未開箱 或 六件全數放入後自動闔上封存） */}
          <img
            src={ASSETS.keepsakeChestClosed}
            alt="雕有油桐花、東方美人茶葉與古銅蝴蝶鎖扣，並繫以客家藍染花布帶的北埔樟木典藏寶箱"
            referrerPolicy="no-referrer"
            className={`absolute inset-0 w-full h-full object-cover transition-all duration-700 ease-out select-none ${
              chestIsPhysicallyOpen
                ? 'opacity-0 scale-[1.03] pointer-events-none'
                : 'opacity-100 scale-100 group-hover:scale-[1.018]'
            }`}
          />

          {/* 開匣態：無隔板開放式雕花樟木寶箱，鋪設整片客家藍染油桐花布 */}
          <img
            src={ASSETS.keepsakeChestOpen}
            alt="掀蓋後的北埔客家雕花樟木寶箱，無內部隔板，鋪設整片寬敞的客家藍染油桐花布內襯"
            referrerPolicy="no-referrer"
            className={`absolute inset-0 w-full h-full object-cover transition-all duration-700 ease-out select-none ${
              chestIsPhysicallyOpen
                ? 'opacity-100 scale-100'
                : 'opacity-0 scale-[0.97] pointer-events-none'
            }`}
          />

          {/* 大木盒開放空間實物堆疊層：橫放貼合箱身、依放入順序自然層層疊放，並以木箱內壁多邊形裁切，絕不超出箱外 */}
          {chestIsPhysicallyOpen && (
            <div
              className="absolute inset-0 z-10 pointer-events-none"
              style={{ clipPath: CHEST_INNER_CLIP_PATH }}
            >
              {packedOrder.map((stationId, orderIdx) => {
                const slot = slotById[stationId];
                const layer =
                  CHEST_STACK_LAYERS[orderIdx] ||
                  CHEST_STACK_LAYERS[CHEST_STACK_LAYERS.length - 1];
                const isSelected = activeStationId === stationId;
                const layRotation = slot.chestLayAngle + layer.jitter;

                return (
                  <button
                    key={stationId}
                    type="button"
                    title={`點擊將「${slot.shortTitle}」從木箱取出`}
                    onClick={(e) => {
                      e.stopPropagation();
                      handleSelectKeepsake(stationId);
                    }}
                    aria-label={`箱內第 ${orderIdx + 1} 層：${slot.rewardTitle}，點擊取出`}
                    style={{
                      left: `${layer.left}%`,
                      top: `${layer.top}%`,
                      zIndex: 10 + orderIdx * 2,
                      transform: `translate(-50%, -50%) rotate(${layRotation}deg)`,
                    }}
                    className={`pointer-events-auto absolute flex items-center justify-center cursor-pointer focus-visible:outline-none transition-all duration-200 hover:-translate-y-1 ${
                      isSelected
                        ? 'drop-shadow-[0_14px_22px_rgba(242,214,154,0.42)]'
                        : `${layer.shadowClass} hover:brightness-105`
                    }`}
                  >
                    <div className="animate-page-enter">
                      {renderKeepsakeVisual(stationId, true)}
                    </div>
                  </button>
                );
              })}
            </div>
          )}

          {/* 畫幅內框細線 */}
          <div
            aria-hidden="true"
            className="absolute inset-2.5 border border-[#4A3624]/22 pointer-events-none z-20"
          />

          {/* 左上角直式文藝落款與硃砂小印 */}
          <div
            aria-hidden="true"
            className="absolute top-3.5 left-3.5 z-20 flex flex-col items-center gap-1.5 pointer-events-none select-none"
          >
            <span
              className="font-serif-tc text-[10.5px] tracking-[0.26em] text-[#352315]/92 bg-[#FAF5E8]/88 px-1 py-1.5 leading-none border border-[#593E2B]/18"
              style={{ writingMode: 'vertical-rl' }}
            >
              {lidClosedAfterPacking
                ? '六珍封存・合匣典藏'
                : chestIsPhysicallyOpen
                  ? '開匣納珍・藍染襯底'
                  : '北埔藏珍・客家樟木'}
            </span>
            <span className="w-4 h-4 border border-[#A34232]/80 text-[#A34232] bg-[#FAF5E8]/92 font-serif-tc text-[9px] font-bold flex items-center justify-center leading-none">
              {lidClosedAfterPacking ? '藏' : '珍'}
            </span>
          </div>

          {/* 底部工藝銘刻條 */}
          <div
            aria-hidden="true"
            className="absolute bottom-3 inset-x-3 z-20 flex justify-center pointer-events-none select-none"
          >
            <div className="bg-[#2B1C10]/78 backdrop-blur-[2px] text-[#F4E7CF] border border-[#D4B072]/35 px-3.5 py-1 text-[10.5px] sm:text-xs font-serif-tc tracking-[0.14em] text-center">
              台灣樟木榫接 · 油桐花與茶枝浮雕 · 古銅蝴蝶鎖扣 · 客家藍染油桐花布內襯
            </div>
          </div>
        </div>

        {/* 狀態一：尚未開箱 */}
        {!rewardUnlocked && (
          <div className="flex flex-col items-center gap-2.5 text-center pt-1">
            <button
              type="button"
              onClick={handleOpenChest}
              className="tactile-interactive inline-flex items-center gap-2 px-8 py-3.5 bg-[#A34232] hover:bg-[#823023] text-[#FAF6EC] font-serif-tc font-bold text-sm sm:text-base tracking-[0.22em] border border-[#6E261B]/35 shadow-sm cursor-pointer"
            >
              <Lock className="w-4 h-4" />
              開啟北埔客家木箱
            </button>
            <p className="text-xs text-[#6B5A48] font-serif-tc tracking-wider">
              輕觸木箱或解開古銅蝴蝶鎖扣，展開客家藍染內襯典藏寶箱
            </p>
          </div>
        )}

        {/* 狀態二：六件全數放入後，大木箱已自動闔上封存 */}
        {rewardUnlocked && lidClosedAfterPacking && (
          <div className="space-y-5 text-center animate-page-enter pt-1">
            <div className="max-w-xl mx-auto bg-[#F8F1E2] border border-[#B08D57]/45 p-5 space-y-3">
              <p className="inline-flex items-center gap-1.5 font-serif-tc font-bold text-xs tracking-[0.22em] text-[#A34232]">
                <Lock className="w-3.5 h-3.5" />
                合匣封存完成 · 古銅蝴蝶鎖扣已扣上
              </p>
              <h3 className="font-serif-tc text-xl font-bold text-[#2C241B]">
                六件北埔走讀小獎勵已全數珍藏入箱
              </h3>
              <p className="text-xs sm:text-sm text-[#594836] font-serif-tc leading-relaxed">
                所有小獎勵皆已安穩收進藍染內襯樟木箱中，並為你自動闔上封存：
              </p>
              <ol className="grid grid-cols-2 sm:grid-cols-3 gap-2 pt-1 text-left">
                {packedOrder.map((stId, idx) => {
                  const item = slotById[stId];
                  return (
                    <li
                      key={stId}
                      className="px-2.5 py-1.5 bg-[#FFFDF8] border border-[#593E2B]/20 text-[11px] font-serif-tc text-[#352315] truncate"
                    >
                      <span className="font-bold text-[#A34232] mr-1">
                        {idx + 1}.
                      </span>
                      {item.shortTitle}
                    </li>
                  );
                })}
              </ol>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={handleOpenChest}
                className="tactile-interactive inline-flex items-center gap-1.5 px-5 py-3 border border-[#593E2B]/40 bg-[#FAF5E8] hover:bg-[#EFE5D2] text-[#352315] font-serif-tc font-bold text-sm tracking-wider cursor-pointer"
              >
                <Unlock className="w-4 h-4" />
                再次開箱檢視／重新擺放
              </button>
              <button
                type="button"
                onClick={() => {
                  soundEngine.playPageTurn();
                  onNextPage();
                }}
                className="tactile-interactive inline-flex items-center gap-2 px-8 py-3 bg-[#4A6352] hover:bg-[#3A5041] text-[#FAF6EC] font-serif-tc font-bold text-sm tracking-widest cursor-pointer shadow-sm"
              >
                前往旅程完成總覽
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* 狀態三：掀蓋互動中 — 點選下方小獎勵，以原尺寸原立體感直接放入上方開放式大木盒 */}
        {chestIsPhysicallyOpen && (
          <div className="space-y-5 animate-page-enter">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 border-b border-[#593E2B]/20 pb-3.5">
              <div className="space-y-1">
                <p className="inline-flex items-center gap-1.5 font-serif-tc font-bold text-xs tracking-[0.2em] text-[#A34232]">
                  <Unlock className="w-3.5 h-3.5" />
                  開匣收納體驗 · 六關典藏小獎勵
                </p>
                <h3 className="font-serif-tc text-lg sm:text-xl font-bold text-[#2C241B]">
                  點選下方小獎勵，依序放入上方樟木寶箱
                </h3>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <span className="font-serif-tc text-xs font-semibold text-[#4A3B2C] bg-[#EFE7D7] border border-[#593E2B]/22 px-3 py-1.5 tabular-nums">
                  已收入 {packedOrder.length} / 6 件
                </span>
                {!allPacked ? (
                  <button
                    type="button"
                    onClick={handlePackAll}
                    disabled={isAutoPacking}
                    className="tactile-interactive inline-flex items-center gap-1.5 px-4 py-1.5 bg-[#263C54] hover:bg-[#1B2D41] disabled:opacity-60 text-[#FAF5E8] font-serif-tc font-bold text-xs tracking-widest border border-[#D4B072]/40 cursor-pointer"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-[#E5C17B]" />
                    一鍵收入六關小獎勵
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleUnpackAll}
                    className="tactile-interactive inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-[#F7F3EA] hover:bg-[#ECE4D4] text-[#4A3B2C] font-serif-tc font-bold text-xs tracking-wider border border-[#593E2B]/30 cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    全部取出重擺
                  </button>
                )}
              </div>
            </div>

            {isClosingSoon && (
              <div
                role="status"
                className="px-4 py-2.5 bg-[#FAF0E2] border border-[#A34232]/45 text-center font-serif-tc text-xs sm:text-sm font-bold text-[#9B3526] tracking-wider animate-page-enter"
              >
                六件北埔小獎勵已全數收入大木盒，樟木寶箱即將自動闔上封存⋯
              </div>
            )}

            {/* 典藏文物展台：無木格框線，直接呈現原件大小與立體質感，點擊即放入大木箱 */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 sm:gap-5 pt-1">
              {slots.map((slot) => {
                const placedIndex = packedOrder.indexOf(slot.stationId);
                const isPacked = placedIndex !== -1;
                const isSelected = activeStationId === slot.stationId;

                return (
                  <button
                    key={slot.stationId}
                    type="button"
                    onClick={() => handleSelectKeepsake(slot.stationId)}
                    aria-label={
                      isPacked
                        ? `${slot.stationShort}：已放入木箱（第 ${placedIndex + 1} 件），點擊從木箱取出`
                        : `${slot.stationShort}：點擊將${slot.rewardTitle}放入木箱`
                    }
                    className={`group relative text-left px-3 py-3.5 flex flex-col justify-between transition-all duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A34232] border ${
                      isSelected
                        ? 'bg-[#FAF3E3] border-[#A34232]/55 shadow-sm'
                        : isPacked
                          ? 'bg-[#F3ECE0]/75 border-[#593E2B]/18 hover:border-[#A34232]/45'
                          : 'bg-[#FBF7EE] border-[#593E2B]/18 hover:border-[#A34232]/50 hover:bg-[#FAF2E1]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1.5 text-[11px] font-serif-tc">
                      <span className="text-[#6B5A48] font-semibold truncate">
                        {slot.stationShort}
                      </span>
                      {isPacked ? (
                        <span className="inline-flex items-center gap-0.5 text-[#A34232] font-bold shrink-0 tabular-nums">
                          <Check className="w-3 h-3" />
                          已入箱 {placedIndex + 1}
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-0.5 text-[#4A6352] font-semibold shrink-0">
                          <Plus className="w-3 h-3" />
                          放入
                        </span>
                      )}
                    </div>

                    <div className="min-h-[164px] flex items-center justify-center py-3">
                      <div
                        className={`transition-opacity duration-300 ${
                          isPacked ? 'opacity-45' : 'opacity-100'
                        }`}
                      >
                        {renderKeepsakeVisual(slot.stationId, false)}
                      </div>
                    </div>

                    <div className="border-t border-[#593E2B]/12 pt-2 space-y-0.5">
                      <p className="font-serif-tc text-xs font-bold text-[#2C241B] truncate">
                        {slot.rewardTitle}
                      </p>
                      <p className="font-serif-tc text-[10.5px] text-[#6B5A48] truncate">
                        {isPacked
                          ? '已放入木箱・再次點擊可取出'
                          : '點擊原尺寸放入大木盒'}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* 選中典藏小物的解說銘牌 */}
            {inspectedSlot ? (
              <div className="bg-[#FAF5E9] border border-[#593E2B]/25 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 animate-page-enter">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2 text-[11px] font-serif-tc">
                    <span className="font-bold tracking-[0.16em] text-[#A34232]">
                      {inspectedSlot.stationFull}
                      {inspectedRank > 0
                        ? ` · 第 ${inspectedRank} 順位放入木箱`
                        : ''}
                    </span>
                    {!inspectedSlot.earned && (
                      <span className="text-[#6B5A48]">
                        · 預覽試放（通關後自動同步專屬紀錄）
                      </span>
                    )}
                  </div>
                  <p className="font-serif-tc text-sm font-bold text-[#2C241B]">
                    {inspectedSlot.rewardTitle}
                  </p>
                  <p className="font-serif-tc text-xs text-[#4F4336] leading-relaxed">
                    {inspectedSlot.personalSummary}
                  </p>
                </div>

                {packedOrder.includes(inspectedSlot.stationId) &&
                  !isClosingSoon && (
                    <button
                      type="button"
                      onClick={() => handleRemoveItem(inspectedSlot.stationId)}
                      className="tactile-interactive shrink-0 self-start sm:self-center px-3.5 py-2 border border-[#593E2B]/32 bg-[#F2EBE0] hover:bg-[#E7DDD0] text-[#3B2A1A] font-serif-tc text-xs font-bold tracking-wider cursor-pointer"
                    >
                      從木箱取出
                    </button>
                  )}
              </div>
            ) : (
              <div className="bg-[#F6F0E3] border border-[#593E2B]/18 px-4 py-3 text-center">
                <p className="font-serif-tc text-xs text-[#594A3B] tracking-wide">
                  點選下方小獎勵即可放入上方樟木箱，再次點選箱內或下方已入箱物品即可直接取出；六件全數收入後木箱會自動闔蓋封存。
                </p>
              </div>
            )}

            {/* 底部收尾：前往最終總覽 */}
            <div className="flex justify-center pt-1">
              <button
                type="button"
                onClick={() => {
                  soundEngine.playPageTurn();
                  onNextPage();
                }}
                className="tactile-interactive inline-flex items-center gap-2 px-8 py-3 bg-[#4A6352] hover:bg-[#3A5041] text-[#FAF6EC] font-serif-tc font-bold text-sm tracking-widest cursor-pointer shadow-sm"
              >
                前往旅程完成總覽
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
