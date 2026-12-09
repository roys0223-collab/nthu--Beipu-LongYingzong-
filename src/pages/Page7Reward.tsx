import React, { CSSProperties, useMemo, useState } from 'react';
import { ArrowRight, Compass, Lock, Unlock } from 'lucide-react';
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
  onGoToMap: () => void;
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
}

/** 打開寶箱時，六件禮物從箱口中心正面朝向觀眾彈出並呈兩列弧形展開的座標與起跳位移 */
const CHEST_POPOUT_SLOTS: {
  left: number;
  top: number;
  fromX: number;
  fromY: number;
  tilt: number;
}[] = [
  { left: 22, top: 30, fromX: 165, fromY: 115, tilt: -2.5 },
  { left: 50, top: 25, fromX: 0, fromY: 140, tilt: 0 },
  { left: 78, top: 30, fromX: -165, fromY: 115, tilt: 2.5 },
  { left: 24, top: 67, fromX: 155, fromY: -35, tilt: -2 },
  { left: 51, top: 70, fromX: 0, fromY: -55, tilt: 1 },
  { left: 77, top: 65, fromX: -155, fromY: -30, tilt: 2 },
];

export const Page7Reward: React.FC<Page7RewardProps> = ({
  state,
  onUnlockReward,
  onGoToMap,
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

  const canOpenChest = completedStations.length >= 6;
  const remainingCount = Math.max(0, 6 - completedStations.length);

  // 初始為闔上狀態：完成六關後點一下開啟並從箱內正面彈出禮物，再點一下關起來，可反覆開合
  const [isChestOpen, setIsChestOpen] = useState(false);
  const [openCycle, setOpenCycle] = useState(0);
  const [lockedNotice, setLockedNotice] = useState(false);
  const [inspectedStationId, setInspectedStationId] =
    useState<StationId | null>(null);

  const effectiveChestOpen = canOpenChest && isChestOpen;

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
      },
      {
        stationId: 4,
        slotNo: '第四件',
        stationShort: '鄒記菜包',
        stationFull: '第四站・鄒記菜包',
        rewardTitle: '北埔客家米食造型和紙貼紙頁',
        shortTitle: '客家米食貼紙頁',
        personalSummary: votedRiceCake
          ? `收錄豬籠粄、紅龜粄、水粄、石柿餅、客家小炒與麻糬六款模切和紙貼紙，並記錄你最愛的「${votedRiceCake.name}」。`
          : '收錄豬籠粄、紅龜粄、傳統水粄、石柿餅、客家小炒與手工麻糬六款北埔客家米食模切和紙貼紙。',
        earned: completedStations.includes(4) || Boolean(votedRiceCakeId),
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

  const handleToggleChest = () => {
    if (!canOpenChest) {
      soundEngine.playWoodKnockWrong();
      setLockedNotice(true);
      return;
    }

    setLockedNotice(false);
    if (!effectiveChestOpen) {
      soundEngine.playWoodenChestOpen();
      soundEngine.playUnlockChime();
      if (!rewardUnlocked) {
        onUnlockReward();
      }
      setOpenCycle((prev) => prev + 1);
      setIsChestOpen(true);
    } else {
      soundEngine.playWoodenChestOpen();
      setIsChestOpen(false);
    }
  };

  const inspectedSlot = inspectedStationId
    ? slots.find((s) => s.stationId === inspectedStationId) ?? null
    : null;

  const isLightCoasterGlaze =
    selectedTheme.id === 'celadon' || selectedTheme.id === 'paleYellow';

  // 配合實體厚陶瓷杯墊，字級依字數精算並強制單行，絕不跳行
  const coasterPhraseFontClass =
    selectedPhrase.phrase.length >= 7
      ? 'text-[9px] sm:text-[10.5px] tracking-normal'
      : selectedPhrase.phrase.length >= 5
        ? 'text-[11px] sm:text-[12.5px] tracking-[0.04em]'
        : 'text-[13px] sm:text-[14.5px] tracking-[0.1em]';

  /** 六大關卡小獎勵實體原件（箱內與下方一覽完全共用同一尺寸與真實材質厚度） */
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
            {/* 中層：素燒陶土側壁立體厚度 */}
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
            {/* 與鄒記菜包一致的薄款離型紙貼紙頁吊卡封頭 */}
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
          以台灣樟木精雕油桐花、東方美人茶枝與古厝窗櫺紋，內襯整片客家藍染油桐花布。輕觸木箱即可開啟檢視闖關珍藏小禮物，再按一下即可闔上收藏。
        </p>
      </div>

      {/* 單一焦點舞台：北埔客家典藏木箱 */}
      <div className="max-w-3xl mx-auto xuan-paper archive-frame p-4 sm:p-7 space-y-6">
        {/* 完成六大關卡後方可開啟：打開時六件小禮物從箱內彈出、正面朝向觀眾；再按一下可闔上 */}
        <div
          role="button"
          tabIndex={0}
          onClick={handleToggleChest}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              handleToggleChest();
            }
          }}
          aria-disabled={!canOpenChest}
          aria-pressed={effectiveChestOpen}
          aria-label={
            !canOpenChest
              ? `北埔客家雕花樟木寶箱尚未解鎖，尚餘 ${remainingCount} 個關卡待完成`
              : effectiveChestOpen
                ? '已開啟的北埔客家雕花樟木寶箱，六件闖關小禮物已從箱內彈出，點擊可闔上木箱'
                : '已解鎖的北埔客家雕花樟木寶箱，點擊即可開啟讓六件小禮物從箱內彈出'
          }
          className={`relative w-full aspect-[4/3] overflow-hidden border border-[#593E2B]/32 bg-[#F5EFE2] shadow-[0_18px_36px_-18px_rgba(44,31,18,0.38)] group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A34232] ${
            canOpenChest ? 'cursor-pointer' : 'cursor-not-allowed'
          }`}
        >
          {/* 開盒暖金綻放光暈（從寶箱內部向上散發） */}
          <div
            aria-hidden="true"
            className={`absolute inset-0 bg-[radial-gradient(circle_at_50%_54%,rgba(255,228,158,0.44),rgba(235,196,120,0.16)_46%,transparent_72%)] transition-opacity duration-700 pointer-events-none z-10 ${
              effectiveChestOpen ? 'opacity-100' : 'opacity-0'
            }`}
          />

          {/* 閉匣態 */}
          <img
            src={ASSETS.keepsakeChestClosed}
            alt="雕有油桐花、東方美人茶葉與古銅蝴蝶鎖扣，並繫以客家藍染花布帶的北埔樟木典藏寶箱"
            referrerPolicy="no-referrer"
            className={`absolute inset-0 w-full h-full object-cover transition-all duration-700 ease-out select-none ${
              effectiveChestOpen
                ? 'opacity-0 scale-[1.03] pointer-events-none'
                : canOpenChest
                  ? 'opacity-100 scale-100 group-hover:scale-[1.018]'
                  : 'opacity-95 saturate-[0.88] scale-100'
            }`}
          />

          {/* 開匣態：無隔板開放式雕花樟木寶箱，鋪設整片客家藍染油桐花布 */}
          <img
            src={ASSETS.keepsakeChestOpen}
            alt="掀蓋後的北埔客家雕花樟木寶箱，內部鋪設整片寬敞的客家藍染油桐花布內襯"
            referrerPolicy="no-referrer"
            className={`absolute inset-0 w-full h-full object-cover transition-all duration-700 ease-out select-none ${
              effectiveChestOpen
                ? 'opacity-100 scale-100'
                : 'opacity-0 scale-[0.97] pointer-events-none'
            }`}
          />

          {/* 開箱時六件闖關小禮物從寶箱中心向上彈出，全數正面朝向觀眾清晰展開 */}
          {effectiveChestOpen && (
            <div
              key={openCycle}
              className="absolute inset-0 z-20 pointer-events-none"
            >
              {slots.map((slot, idx) => {
                const pos = CHEST_POPOUT_SLOTS[idx] || CHEST_POPOUT_SLOTS[0];
                const popStyle = {
                  left: `${pos.left}%`,
                  top: `${pos.top}%`,
                  zIndex: 20 + idx,
                  animationDelay: `${idx * 75}ms`,
                  '--pop-from-x': `${pos.fromX}px`,
                  '--pop-from-y': `${pos.fromY}px`,
                  '--pop-tilt': `${pos.tilt}deg`,
                } as CSSProperties;

                return (
                  <div
                    key={slot.stationId}
                    style={popStyle}
                    className="absolute animate-chest-gift-pop flex items-center justify-center drop-shadow-[0_14px_20px_rgba(12,16,22,0.42)]"
                  >
                    <div className="scale-[0.58] sm:scale-[0.88] md:scale-100 origin-center">
                      {renderKeepsakeVisual(slot.stationId, true)}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* 尚未完成任務時的古銅鎖封印提示層 */}
          {!canOpenChest && (
            <div className="absolute inset-0 z-20 bg-[#1F160E]/34 flex items-center justify-center p-4 pointer-events-none">
              <div className="bg-[#FAF5E8]/94 border border-[#8E6A3A]/55 px-5 py-3.5 text-center shadow-[0_14px_30px_-12px_rgba(18,12,6,0.55)] max-w-xs space-y-1">
                <p className="inline-flex items-center justify-center gap-1.5 font-serif-tc text-xs font-bold tracking-[0.2em] text-[#9E3526]">
                  <Lock className="w-3.5 h-3.5" />
                  古銅蝴蝶鎖扣尚未解開
                </p>
                <p className="font-serif-tc text-sm font-bold text-[#2C241B]">
                  已完成 {completedStations.length} / 6 個關卡
                </p>
                <p className="font-serif-tc text-[11px] text-[#594836]">
                  完成全部六站任務並蓋章後即可開啟木箱
                </p>
              </div>
            </div>
          )}

          {/* 畫幅內框細線 */}
          <div
            aria-hidden="true"
            className="absolute inset-2.5 border border-[#4A3624]/22 pointer-events-none z-30"
          />

          {/* 左上角直式文藝落款與硃砂小印 */}
          <div
            aria-hidden="true"
            className="absolute top-3.5 left-3.5 z-30 flex flex-col items-center gap-1.5 pointer-events-none select-none"
          >
            <span
              className="font-serif-tc text-[10.5px] tracking-[0.26em] text-[#352315]/92 bg-[#FAF5E8]/88 px-1 py-1.5 leading-none border border-[#593E2B]/18"
              style={{ writingMode: 'vertical-rl' }}
            >
              {effectiveChestOpen
                ? '開匣賞珍・滿載而歸'
                : canOpenChest
                  ? '六印齊全・啟匣領珍'
                  : '北埔藏珍・尚未解鎖'}
            </span>
            <span className="w-4 h-4 border border-[#A34232]/80 text-[#A34232] bg-[#FAF5E8]/92 font-serif-tc text-[9px] font-bold flex items-center justify-center leading-none">
              {effectiveChestOpen ? '啟' : canOpenChest ? '珍' : '鎖'}
            </span>
          </div>

          {/* 底部工藝銘刻條 */}
          <div
            aria-hidden="true"
            className="absolute bottom-3 inset-x-3 z-30 flex justify-center pointer-events-none select-none"
          >
            <div className="bg-[#2B1C10]/78 backdrop-blur-[2px] text-[#F4E7CF] border border-[#D4B072]/35 px-3.5 py-1 text-[10.5px] sm:text-xs font-serif-tc tracking-[0.14em] text-center">
              {!canOpenChest
                ? `尚餘 ${remainingCount} 道北埔關卡待完成 · 集滿六色印章即可解鎖開箱`
                : effectiveChestOpen
                  ? '點擊木箱任一處可闔蓋收藏 · 再點一下可再次彈出賞析'
                  : '輕觸木箱開啟古銅蝴蝶鎖扣 · 六關珍藏小禮物將從箱內彈出'}
            </div>
          </div>
        </div>

        {/* 主要開合控制與引導按鈕 */}
        <div className="flex flex-col items-center gap-3 text-center pt-1">
          {lockedNotice && !canOpenChest && (
            <p
              role="status"
              className="text-xs sm:text-sm font-serif-tc font-bold text-[#9E3526] bg-[#FAF0E2] border border-[#A34232]/35 px-4 py-2 animate-page-enter"
            >
              尚未完成全部六站任務（目前 {completedStations.length} / 6 關），請先完成其餘 {remainingCount} 個關卡並蓋章，才能開啟寶箱。
            </p>
          )}

          <div className="flex flex-wrap items-center justify-center gap-3">
            {canOpenChest ? (
              <button
                type="button"
                onClick={handleToggleChest}
                className={`tactile-interactive inline-flex items-center gap-2 px-7 py-3 font-serif-tc font-bold text-sm sm:text-base tracking-[0.2em] shadow-sm cursor-pointer transition-colors ${
                  effectiveChestOpen
                    ? 'border border-[#593E2B]/40 bg-[#FAF5E8] hover:bg-[#EFE5D2] text-[#352315]'
                    : 'bg-[#A34232] hover:bg-[#823023] text-[#FAF6EC] border border-[#6E261B]/35'
                }`}
              >
                {effectiveChestOpen ? (
                  <>
                    <Lock className="w-4 h-4" />
                    闔上北埔客家木箱
                  </>
                ) : (
                  <>
                    <Unlock className="w-4 h-4" />
                    開啟北埔客家木箱
                  </>
                )}
              </button>
            ) : (
              <>
                <button
                  type="button"
                  disabled
                  className="inline-flex items-center gap-2 px-6 py-3 bg-[#DDD6C7] text-[#756A5C] border border-[#593E2B]/20 font-serif-tc font-bold text-sm tracking-[0.16em] cursor-not-allowed"
                >
                  <Lock className="w-4 h-4" />
                  完成六關後解鎖開箱（{completedStations.length} / 6）
                </button>
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playPageTurn();
                    onGoToMap();
                  }}
                  className="tactile-interactive inline-flex items-center gap-2 px-7 py-3 bg-[#A34232] hover:bg-[#823023] text-[#FAF6EC] font-serif-tc font-bold text-sm tracking-widest cursor-pointer shadow-sm"
                >
                  <Compass className="w-4 h-4" />
                  前往六大關卡繼續闖關
                </button>
              </>
            )}

            {canOpenChest && (effectiveChestOpen || rewardUnlocked) && (
              <button
                type="button"
                onClick={() => {
                  soundEngine.playPageTurn();
                  onNextPage();
                }}
                className="tactile-interactive inline-flex items-center gap-2 px-7 py-3 bg-[#4A6352] hover:bg-[#3A5041] text-[#FAF6EC] font-serif-tc font-bold text-sm sm:text-base tracking-widest cursor-pointer shadow-sm"
              >
                前往旅程完成總覽
                <ArrowRight className="w-4 h-4" />
              </button>
            )}
          </div>

          <p className="text-xs text-[#6B5A48] font-serif-tc tracking-wider">
            {!canOpenChest
              ? '完成龍瑛宗文學館、慈天宮、三十九號擂茶、鄒記菜包、雙古蹟與鄧南光影像館六道關卡即可解鎖寶箱'
              : effectiveChestOpen
                ? '六件北埔走讀小禮物已從木箱正面彈出，再點一下木箱即可闔蓋收納'
                : '六道關卡已全數完成！點一下木箱即可掀蓋，讓六件小禮物從寶箱裡彈出'}
          </p>
        </div>

        {/* 開箱後於下方呈現箱內珍藏小禮物一覽（純賞析檢視） */}
        {effectiveChestOpen && (
          <div className="space-y-5 pt-4 border-t border-[#593E2B]/20 animate-page-enter">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
              <div className="space-y-0.5">
                <p className="font-serif-tc font-bold text-xs tracking-[0.2em] text-[#A34232]">
                  箱內珍藏一覽 · 六關紀念小禮物
                </p>
                <h3 className="font-serif-tc text-lg font-bold text-[#2C241B]">
                  點擊下方任一藏品可細讀北埔風土故事
                </h3>
              </div>
              <span className="font-serif-tc text-xs text-[#594836] tabular-nums">
                共 {slots.length} 件珍藏小物
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 sm:gap-5">
              {slots.map((slot) => {
                const isSelected = inspectedStationId === slot.stationId;
                return (
                  <button
                    key={slot.stationId}
                    type="button"
                    onClick={() => {
                      soundEngine.playPageTurn();
                      setInspectedStationId((prev) =>
                        prev === slot.stationId ? null : slot.stationId
                      );
                    }}
                    className={`group text-left px-3 py-3.5 flex flex-col justify-between transition-all duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A34232] border ${
                      isSelected
                        ? 'bg-[#FAF3E3] border-[#A34232]/55 shadow-sm'
                        : 'bg-[#FBF7EE] border-[#593E2B]/18 hover:border-[#A34232]/45 hover:bg-[#FAF2E1]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1.5 text-[11px] font-serif-tc">
                      <span className="text-[#6B5A48] font-semibold truncate">
                        {slot.stationShort}
                      </span>
                      <span className="text-[#4A6352] font-semibold shrink-0">
                        已獲得
                      </span>
                    </div>

                    <div className="min-h-[164px] flex items-center justify-center py-3">
                      {renderKeepsakeVisual(slot.stationId, false)}
                    </div>

                    <div className="border-t border-[#593E2B]/12 pt-2">
                      <p className="font-serif-tc text-xs font-bold text-[#2C241B] truncate">
                        {slot.rewardTitle}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>

            {inspectedSlot && (
              <div className="bg-[#FAF5E9] border border-[#593E2B]/25 p-4 space-y-1 animate-page-enter">
                <p className="font-serif-tc text-[11px] font-bold tracking-[0.16em] text-[#A34232]">
                  {inspectedSlot.stationFull}
                </p>
                <p className="font-serif-tc text-sm font-bold text-[#2C241B]">
                  {inspectedSlot.rewardTitle}
                </p>
                <p className="font-serif-tc text-xs text-[#4F4336] leading-relaxed">
                  {inspectedSlot.personalSummary}
                </p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
