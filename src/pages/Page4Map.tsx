import React, { useState } from 'react';
import { ArrowLeft, ArrowRight, Check, Gift, Lock, MapPin, Unlock, X } from 'lucide-react';
import { ASSETS } from '../data/assets';
import {
  CharacterId,
  getStationLockReason,
  isStationUnlocked,
  STATIONS,
  StationId,
  StationMeta,
} from '../data/gameContent';
import {
  CollectedFortune,
  CustomCoasterState,
} from '../types';
import { BeipuHistoricalInkMap } from '../components/BeipuHistoricalInkMap';
import { STAMP_LAYERS } from '../components/LayeredStampArtwork';
import { SealStamp } from '../components/SealStamp';
import { Station1Literature } from '../components/stations/Station1Literature';
import { Station2Temple } from '../components/stations/Station2Temple';
import { Station3LeiCha } from '../components/stations/Station3LeiCha';
import { Station4Caibao } from '../components/stations/Station4Caibao';
import { Station5Architecture } from '../components/stations/Station5Architecture';
import { Station6Photography } from '../components/stations/Station6Photography';
import { soundEngine } from '../utils/sound';

interface Page4MapProps {
  activeStationId: StationId | null;
  inProgressStationId: StationId | null;
  onSelectStation: (id: StationId | null) => void;
  completedStations: StationId[];
  characterResult: CharacterId | null;
  collectedFortune: CollectedFortune | null;
  customCoaster: CustomCoasterState;
  votedRiceCakeId: string | null;
  photoCaptured: boolean;
  onCompleteStation: (id: StationId) => void;
  onSaveCharacter: (res: CharacterId) => void;
  onCollectFortune: (f: CollectedFortune) => void;
  onUpdateCoaster: (c: CustomCoasterState) => void;
  onVoteRiceCake: (id: string) => void;
  onCapturePhoto: () => void;
  onNextPage: () => void;
  onGoToReward: () => void;
  showChestPrompt: boolean;
  onDismissChestPrompt: () => void;
}

const STATION_WATERCOLOR_PREVIEW: Record<StationId, string> = {
  1: ASSETS.longHallHero,
  2: ASSETS.citiangongTemple,
  3: ASSETS.leichaShop39Hero,
  4: ASSETS.caibaoShopfront,
  5: ASSETS.archTwinHeritageInk,
  6: ASSETS.dengGalleryHero,
};

export const Page4Map: React.FC<Page4MapProps> = ({
  activeStationId,
  inProgressStationId,
  onSelectStation,
  completedStations,
  characterResult,
  collectedFortune,
  customCoaster,
  votedRiceCakeId,
  photoCaptured,
  onCompleteStation,
  onSaveCharacter,
  onCollectFortune,
  onUpdateCoaster,
  onVoteRiceCake,
  onCapturePhoto,
  onNextPage,
  onGoToReward,
  showChestPrompt,
  onDismissChestPrompt,
}) => {
  const [lockNotice, setLockNotice] = useState<string | null>(null);

  const activeStation: StationMeta | null =
    STATIONS.find((s) => s.id === activeStationId) || null;

  const lockInfo = getStationLockReason(completedStations, inProgressStationId);
  const remainingUncompleted = STATIONS.filter(
    (s) => !completedStations.includes(s.id)
  );
  const activeInProgressStation =
    inProgressStationId !== null &&
    !completedStations.includes(inProgressStationId)
      ? STATIONS.find((s) => s.id === inProgressStationId) || null
      : null;

  const openStation = (id: StationId) => {
    if (!isStationUnlocked(id, completedStations, inProgressStationId)) {
      soundEngine.playWoodKnockWrong();
      setLockNotice(lockInfo.detailText);
      return;
    }
    setLockNotice(null);
    soundEngine.playPageTurn();
    onSelectStation(id);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const closeStation = () => {
    soundEngine.playPageTurn();
    onSelectStation(null);
  };

  const handleStationCompleteAndReturn = (id: StationId) => {
    onCompleteStation(id);
    window.setTimeout(() => {
      onSelectStation(null);
    }, 550);
  };

  // 若已點選特定站點，展開該站任務卡與完整互動關卡
  if (activeStation) {
    const isCompleted = completedStations.includes(activeStation.id);
    return (
      <div className="animate-page-enter space-y-5">
        {/* 頂部返回地圖與站點導覽列 */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={closeStation}
            className="inline-flex items-center gap-2 px-4 py-2 border border-[#593E2B]/40 bg-[#FAF5E8] hover:bg-[#EFE3CA] text-[#352315] font-serif-tc font-bold text-sm cursor-pointer transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            返回地圖
          </button>

          <div className="text-xs text-[#66503C] tabular-nums">
            {activeStation.orderLabel} · {activeStation.name} ·{' '}
            <span className={isCompleted ? 'text-[#A34232] font-bold' : ''}>
              {isCompleted ? '已套印色版' : '探索中'}
            </span>
          </div>
        </div>

        {/* 任務卡基本資訊摘要列（站名、關卡名稱＋一行一行橫式條列：任務內容、互動體驗、紀念小物） */}
        <div className="xuan-paper-warm border border-[#593E2B]/30 p-5 space-y-4">
          <div className="pb-3 border-b border-[#593E2B]/18 space-y-1">
            <p className="text-xs tracking-widest text-[#9B3526] font-medium">
              {activeStation.orderLabel} · {activeStation.subtitle}
            </p>
            <h2 className="font-serif-tc text-xl sm:text-2xl font-bold text-[#352315]">
              {activeStation.name}｜{activeStation.stageTitle}
            </h2>
          </div>

          <dl className="divide-y divide-[#593E2B]/14 text-xs sm:text-sm">
            <div className="py-2 first:pt-0 flex flex-col sm:flex-row sm:items-baseline gap-1 sm:gap-4">
              <dt className="font-serif-tc font-bold text-[#254436] sm:w-24 shrink-0 tracking-wider">
                任務內容
              </dt>
              <dd className="text-[#352315] leading-relaxed flex-1">
                {activeStation.taskSummary}
              </dd>
            </div>
            <div className="py-2 flex flex-col sm:flex-row sm:items-baseline gap-1 sm:gap-4">
              <dt className="font-serif-tc font-bold text-[#254436] sm:w-24 shrink-0 tracking-wider">
                互動體驗
              </dt>
              <dd className="text-[#352315] leading-relaxed flex-1">
                {activeStation.interactiveLabel}
              </dd>
            </div>
            <div className="py-2 last:pb-0 flex flex-col sm:flex-row sm:items-baseline gap-1 sm:gap-4">
              <dt className="font-serif-tc font-bold text-[#9B3526] sm:w-24 shrink-0 tracking-wider">
                紀念小物
              </dt>
              <dd className="text-[#352315] font-medium leading-relaxed flex-1">
                {activeStation.souvenir}
              </dd>
            </div>
          </dl>
        </div>

        {/* 對應關卡實作元件 */}
        <div>
          {activeStation.id === 1 && (
            <Station1Literature
              existingResult={characterResult}
              isCompleted={isCompleted}
              onSaveResult={onSaveCharacter}
              onComplete={() => handleStationCompleteAndReturn(1)}
            />
          )}
          {activeStation.id === 2 && (
            <Station2Temple
              collectedFortune={collectedFortune}
              isCompleted={isCompleted}
              onCollectFortune={onCollectFortune}
              onComplete={() => handleStationCompleteAndReturn(2)}
            />
          )}
          {activeStation.id === 3 && (
            <Station3LeiCha
              coasterState={customCoaster}
              isCompleted={isCompleted}
              onUpdateCoaster={onUpdateCoaster}
              onComplete={() => handleStationCompleteAndReturn(3)}
            />
          )}
          {activeStation.id === 4 && (
            <Station4Caibao
              votedRiceCakeId={votedRiceCakeId}
              isCompleted={isCompleted}
              onVoteRiceCake={onVoteRiceCake}
              onComplete={() => handleStationCompleteAndReturn(4)}
            />
          )}
          {activeStation.id === 5 && (
            <Station5Architecture
              isCompleted={isCompleted}
              onComplete={() => handleStationCompleteAndReturn(5)}
            />
          )}
          {activeStation.id === 6 && (
            <Station6Photography
              photoCaptured={photoCaptured}
              isCompleted={isCompleted}
              onCapturePhoto={onCapturePhoto}
              onComplete={() => handleStationCompleteAndReturn(6)}
            />
          )}
        </div>

        {/* 底部返回地圖與解鎖下一關按鈕 */}
        <div className="pt-2 flex flex-wrap justify-between items-center gap-3">
          <button
            type="button"
            onClick={closeStation}
            className="inline-flex items-center gap-2 px-5 py-2.5 border border-[#593E2B]/40 bg-[#FAF5E8] hover:bg-[#EFE3CA] text-[#352315] font-serif-tc font-bold text-sm cursor-pointer transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            返回六大關卡地圖
          </button>

          {completedStations.length < 6 ? (
            <button
              type="button"
              disabled={!isCompleted}
              onClick={() => {
                if (remainingUncompleted.length === 1) {
                  openStation(remainingUncompleted[0].id);
                } else {
                  closeStation();
                }
              }}
              className={`inline-flex items-center gap-2 px-5 py-2.5 font-serif-tc font-bold text-sm transition-colors ${
                isCompleted
                  ? 'bg-[#254436] hover:bg-[#1A3327] text-[#FAF5E8] cursor-pointer'
                  : 'bg-[#D8D1C2] text-[#786A5B] border border-[#593E2B]/25 cursor-not-allowed'
              }`}
            >
              {isCompleted ? (
                <>
                  {remainingUncompleted.length === 1
                    ? `前往最後一站（${remainingUncompleted[0].shortName}）`
                    : '返回地圖・自選下一關'}
                  <ArrowRight className="w-4 h-4" />
                </>
              ) : (
                <>
                  <Lock className="w-3.5 h-3.5" />
                  完成並蓋章後解鎖下一關
                </>
              )}
            </button>
          ) : (
            <button
              type="button"
              onClick={() => {
                soundEngine.playUnlockChime();
                onGoToReward();
              }}
              className="tactile-interactive inline-flex items-center gap-2 px-5 py-2.5 bg-[#A34232] hover:bg-[#823023] text-[#FAF5E8] font-serif-tc font-bold text-sm cursor-pointer"
            >
              <Gift className="w-4 h-4" />
              前往解鎖寶箱
              <ArrowRight className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
    );
  }

  // 主地圖檢視：北埔復古水墨手繪地圖 + 六個可點擊地點
  return (
    <div className="animate-page-enter space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <p className="text-xs tracking-[0.24em] text-[#254436] font-serif-tc font-semibold">
            北埔探險地圖 · 六大走讀關卡
          </p>
          <h2 className="font-serif-tc text-2xl sm:text-3xl font-bold text-[#352315] mt-1">
            點擊地圖站點，解鎖每一道時光線索
          </h2>
        </div>
        <div className="text-xs sm:text-sm text-[#593E2B] tabular-nums">
          已完成探索：
          <strong className="text-[#9B3526] text-base ml-1">
            {completedStations.length} / 6
          </strong>{' '}
          站
        </div>
      </div>

      <div className="px-4 py-2.5 bg-[#F4ECE0] border border-[#593E2B]/25 text-xs sm:text-sm font-serif-tc text-[#4E3927] flex flex-wrap items-center justify-between gap-2">
        <span>
          {!completedStations.includes(1)
            ? '闖關規則：請先完成第一站「龍瑛宗文學館」破關並蓋章；之後每完成一關，即可不依順序自由選擇下一關挑戰。'
            : activeInProgressStation
              ? `目前進行中：「${activeInProgressStation.name}」——完成並蓋章後即可自由解鎖其餘未完成關卡。`
              : completedStations.length < 6
                ? '已解鎖自選下一關！現在可不依順序，自由點選任一未完成站點開始挑戰（完成該關後即解鎖下一關）。'
                : '六大走讀關卡皆已破關並套印完成，可隨時重溫任一站點或前往查看套色通行證。'}
        </span>
      </div>

      {lockNotice && (
        <div
          role="status"
          className="px-4 py-3 bg-[#FAF0E2] border border-[#A34232]/45 text-xs sm:text-sm font-serif-tc text-[#8C2B1E] flex items-center justify-between gap-3"
        >
          <span className="inline-flex items-center gap-2">
            <Lock className="w-4 h-4 shrink-0" />
            <span>{lockNotice}</span>
          </span>
          <button
            type="button"
            onClick={() => setLockNotice(null)}
            className="text-xs underline underline-offset-2 shrink-0 cursor-pointer"
          >
            知道了
          </button>
        </div>
      )}

      {/* 台灣懷舊水墨北埔山城實景互動容器 */}
      <div className="xuan-paper archive-frame p-3 sm:p-5 space-y-3">
        <div className="p-1.5 sm:p-2 bg-[#DFD3B9]/85 border border-[#4E3824]/45 shadow-inner">
          <div className="relative w-full aspect-[2400/1697] overflow-hidden border border-[#4E3824]/55 bg-[#DFD5BC] shadow-sm">
            <BeipuHistoricalInkMap />

            {/* 沿北埔真實街道串聯六大站點之淡雅硃砂走讀足跡（1→2→3→4→5→6→1） */}
            <svg
              viewBox="0 0 1000 707"
              preserveAspectRatio="none"
              className="absolute inset-0 w-full h-full pointer-events-none"
              aria-hidden="true"
            >
              {/* 主走讀路線：1 文學館(205,198) → 沿北埔街至 2 慈天宮(640,445) → 廟前街 3 擂茶(450,502) → 中正路 4 鄒記菜包(350,219) → 5 金廣福/姜阿新(600,311) → 公園街 6 鄧南光(510,608) */}
              <path
                d="M 205 198 Q 275 330 360 405 Q 485 450 640 445 Q 545 485 450 502 Q 375 390 350 219 Q 485 245 600 311 Q 735 385 690 545 Q 615 585 510 608"
                fill="none"
                stroke="#FAF5E8"
                strokeWidth="4.2"
                strokeLinecap="round"
                opacity="0.46"
              />
              <path
                d="M 205 198 Q 275 330 360 405 Q 485 450 640 445 Q 545 485 450 502 Q 375 390 350 219 Q 485 245 600 311 Q 735 385 690 545 Q 615 585 510 608"
                fill="none"
                stroke="#8E2E20"
                strokeWidth="2.3"
                strokeLinecap="round"
                strokeDasharray="7 8"
                opacity="0.72"
              />
              {/* 返回文學館路線：6 鄧南光(510,608) → 經南側老巷返回 1 文學館(205,198) */}
              <path
                d="M 510 608 Q 275 585 165 465 Q 150 355 205 198"
                fill="none"
                stroke="#FAF5E8"
                strokeWidth="3.4"
                strokeLinecap="round"
                opacity="0.36"
              />
              <path
                d="M 510 608 Q 275 585 165 465 Q 150 355 205 198"
                fill="none"
                stroke="#5A4331"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeDasharray="5 9"
                opacity="0.48"
              />
            </svg>

            {/* 六個可點擊復古套色印記座標點（第一站起點破關後，可自由選站且完成一關解鎖下一關） */}
            {STATIONS.map((station) => {
              const done = completedStations.includes(station.id);
              const unlocked = isStationUnlocked(
                station.id,
                completedStations,
                inProgressStationId
              );
              const isInProgress =
                !done && inProgressStationId === station.id;
              const layer = STAMP_LAYERS.find((l) => l.stationId === station.id)!;
              const previewSrc = STATION_WATERCOLOR_PREVIEW[station.id];
              const showPreviewBelow = station.mapPos.y < 36;
              const alignPreviewLeft = station.mapPos.x < 22;
              return (
                <button
                  key={station.id}
                  type="button"
                  aria-disabled={!unlocked}
                  onClick={() => openStation(station.id)}
                  style={{
                    left: `${station.mapPos.x}%`,
                    top: `${station.mapPos.y}%`,
                  }}
                  className={`group absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center focus-visible:outline-none z-10 hover:z-30 focus-visible:z-30 ${
                    unlocked ? 'cursor-pointer' : 'cursor-not-allowed'
                  }`}
                >
                  {/* 懸停浮現手繪水墨地標小畫片 */}
                  <div
                    className={`hidden sm:block pointer-events-none opacity-0 transition-all duration-200 absolute w-44 bg-[#FAF5E8]/96 border border-[#593E2B]/55 p-1.5 shadow-lg ${
                      showPreviewBelow
                        ? 'top-full mt-2 -translate-y-1.5 group-hover:translate-y-0 group-focus-visible:translate-y-0'
                        : 'bottom-full mb-2.5 translate-y-1.5 group-hover:translate-y-0 group-focus-visible:translate-y-0'
                    } ${
                      alignPreviewLeft ? 'left-0' : 'left-1/2 -translate-x-1/2'
                    } group-hover:opacity-100 group-focus-visible:opacity-100`}
                  >
                    <div className="w-full aspect-[16/10] overflow-hidden border border-[#593E2B]/25 bg-[#EAE0C8]">
                      <img
                        src={previewSrc}
                        alt={station.name}
                        className={`w-full h-full object-cover ${!unlocked ? 'grayscale opacity-70' : ''}`}
                      />
                    </div>
                    <p className="mt-1 text-[11px] font-serif-tc font-bold text-[#352315] text-center truncate">
                      {station.orderLabel} · {station.name}
                    </p>
                    {!unlocked ? (
                      <p className="text-[10px] font-serif-tc text-[#9B3526] text-center mt-0.5">
                        {lockInfo.shortText}
                      </p>
                    ) : isInProgress ? (
                      <p className="text-[10px] font-serif-tc font-bold text-[#254436] text-center mt-0.5">
                        目前進行中・點擊繼續闖關
                      </p>
                    ) : (
                      <p
                        className="text-[10px] font-serif-tc font-bold text-center mt-0.5"
                        style={{ color: layer.inkColor }}
                      >
                        {done ? '已完成・點擊重溫關卡' : '已解鎖・點擊進入關卡'}
                      </p>
                    )}
                  </div>

                  <div
                    className={`relative w-8 h-8 sm:w-11 sm:h-11 rounded-sm border-2 flex items-center justify-center shadow-md transition-all duration-200 ${
                      unlocked
                        ? 'group-hover:scale-110 group-focus-visible:ring-2 group-focus-visible:ring-[#352315]'
                        : 'opacity-75'
                    } ${
                      done
                        ? 'border-[#FAF5E8] text-[#FAF5E8]'
                        : unlocked
                          ? 'bg-[#FAF5E8]/95 border-[#352315] text-[#352315]'
                          : 'bg-[#E7E2D6]/92 border-[#7E766B] text-[#7E766B]'
                    }`}
                    style={
                      done
                        ? { backgroundColor: layer.inkColor }
                        : unlocked
                          ? { borderColor: layer.inkColor, color: layer.inkColor }
                          : undefined
                    }
                  >
                    <span className="font-serif-tc font-black text-sm sm:text-lg">
                      {station.sealChar}
                    </span>
                    <span
                      className="absolute -top-1.5 -left-1.5 sm:-top-2 sm:-left-2 w-4 h-4 sm:w-5 sm:h-5 rounded-full text-[#FAF5E8] text-[9px] sm:text-[10px] font-bold flex items-center justify-center tabular-nums border border-[#FAF5E8]"
                      style={{ backgroundColor: unlocked ? layer.inkColor : '#7E766B' }}
                    >
                      {station.id}
                    </span>
                    {done && (
                      <span
                        className="absolute -bottom-1.5 -right-1.5 w-3.5 h-3.5 sm:w-4 sm:h-4 rounded-full bg-[#FAF5E8] flex items-center justify-center border"
                        style={{ color: layer.inkColor, borderColor: layer.inkColor }}
                      >
                        <Check className="w-2.5 h-2.5 sm:w-3 sm:h-3 stroke-[3]" />
                      </span>
                    )}
                    {!unlocked && (
                      <span className="absolute -bottom-1.5 -right-1.5 w-3.5 h-3.5 sm:w-4 sm:h-4 rounded-full bg-[#5C544B] text-[#FAF5E8] flex items-center justify-center border border-[#FAF5E8]">
                        <Lock className="w-2 h-2 sm:w-2.5 sm:h-2.5" />
                      </span>
                    )}
                  </div>

                  <span
                    className={`mt-0.5 sm:mt-1 px-1.5 sm:px-2 py-0.5 border font-serif-tc font-bold text-[10px] sm:text-xs shadow-xs whitespace-nowrap transition-colors ${
                      unlocked
                        ? 'bg-[#FAF5E8]/95 border-[#593E2B]/45 text-[#352315] group-hover:bg-[#352315] group-hover:text-[#FAF5E8]'
                        : 'bg-[#ECE7DC]/90 border-[#7E766B]/40 text-[#726A60]'
                    }`}
                  >
                    {station.shortName}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* 畫卷下方典雅圖例列 */}
        <div className="flex flex-wrap items-center justify-between gap-2 px-1 text-[11px] sm:text-xs text-[#593E2B]">
          <div className="inline-flex items-center gap-1.5 font-serif-tc">
            <MapPin className="w-3.5 h-3.5 text-[#9B3526] shrink-0" />
            <span>北埔山城水墨全景 · 首站由龍瑛宗文學館啟程，完成一關後即可不依順序自選下一關</span>
          </div>
          <div className="inline-flex items-center gap-3 font-serif-tc text-[11px] text-[#6B5038]">
            <span className="inline-flex items-center gap-1.5">
              <span className="inline-block w-5 border-t-2 border-dashed border-[#8B2B1E]" />
              建議走讀路線
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="inline-block w-5 border-t-2 border-dotted border-[#6C4932]/75" />
              返回文學館
            </span>
          </div>
        </div>
      </div>

      {/* 六站任務索引清單（首站須破文學館，之後每完成一關即解鎖自選下一關） */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {STATIONS.map((station) => {
          const done = completedStations.includes(station.id);
          const unlocked = isStationUnlocked(
            station.id,
            completedStations,
            inProgressStationId
          );
          const isInProgress = !done && inProgressStationId === station.id;
          const layer = STAMP_LAYERS.find((l) => l.stationId === station.id)!;
          return (
            <button
              key={station.id}
              type="button"
              aria-disabled={!unlocked}
              onClick={() => openStation(station.id)}
              className={`group xuan-paper p-4 sm:p-5 text-left border flex flex-col justify-between focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A34232] ${
                done
                  ? 'tactile-interactive bg-[#FAF6EC] hover:bg-[#FFFDF8] cursor-pointer'
                  : isInProgress
                    ? 'tactile-interactive border-2 border-[#A34232] bg-[#FAF4E8] shadow-sm cursor-pointer'
                    : unlocked
                      ? 'tactile-interactive border-[#593E2B]/40 hover:border-[#352315] hover:bg-[#FCF8EE] cursor-pointer'
                      : 'border-[#593E2B]/18 bg-[#EFECE3]/75 opacity-75 cursor-not-allowed'
              }`}
              style={done ? { borderColor: `${layer.inkColor}99` } : undefined}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 text-xs">
                    <span
                      className="font-serif-tc font-semibold"
                      style={{ color: unlocked ? layer.inkColor : '#756C61' }}
                    >
                      {station.orderLabel} · {layer.inkName}
                    </span>
                  </div>
                  <h3 className="font-serif-tc text-base sm:text-lg font-bold text-[#2C3332] mt-1">
                    {station.name}
                  </h3>
                  <p className="text-xs text-[#555F5B] leading-relaxed mt-1.5">
                    {station.taskSummary}
                  </p>
                </div>

                {/* 該站專屬雕刻印版縮影 */}
                <div className="shrink-0 pointer-events-none">
                  <SealStamp
                    stationId={station.id}
                    char={station.sealChar}
                    label={done ? '已套印' : unlocked ? '待套印' : '待解鎖'}
                    sublabel=""
                    unlocked={done}
                    size="sm"
                  />
                </div>
              </div>
              <div className="mt-4 pt-3 border-t border-[#593E2B]/15 flex items-center justify-between text-xs">
                <span className="text-[#5B6662] truncate pr-2">
                  小物：{station.souvenir}
                </span>
                {unlocked ? (
                  <span
                    className="inline-flex items-center gap-1 font-serif-tc font-bold shrink-0"
                    style={{ color: isInProgress ? '#A34232' : layer.inkColor }}
                  >
                    <span>
                      {done
                        ? '重溫關卡'
                        : isInProgress
                          ? '進行中・繼續闖關'
                          : '進入關卡'}
                    </span>
                    <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 font-serif-tc font-medium text-[#7D6F61] shrink-0">
                    <Lock className="w-3 h-3" />
                    {lockInfo.shortText}
                  </span>
                )}
              </div>
            </button>
          );
        })}
      </div>

      {/* 前往下一頁（集章規則）或完成六關後解鎖寶箱提示列 */}
      <div
        className={`xuan-paper-warm border p-5 flex flex-col sm:flex-row items-center justify-between gap-4 ${
          completedStations.length === 6
            ? 'border-[#A34232]/45 bg-[#FAF3E3]'
            : 'border-[#593E2B]/25'
        }`}
      >
        <p className="text-xs sm:text-sm text-[#593E2B]">
          {completedStations.length === 6
            ? '六大關卡皆已破關並套印完成！現在即可立即解鎖北埔典藏寶箱，或先檢視六色套印通行證。'
            : '先完成第一站「龍瑛宗文學館」後，即可不依順序自由挑選下一關（每完成一關解鎖下一關），或隨時先查看集章規則與活動時間。'}
        </p>
        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => {
              soundEngine.playPageTurn();
              onNextPage();
            }}
            className="tactile-interactive inline-flex items-center gap-2 px-5 py-2.5 bg-[#254436] hover:bg-[#1A3327] text-[#FAF5E8] font-serif-tc font-bold text-sm tracking-widest cursor-pointer whitespace-nowrap"
          >
            查看集章規則
            <ArrowRight className="w-4 h-4" />
          </button>

          {completedStations.length === 6 && (
            <button
              type="button"
              onClick={() => {
                soundEngine.playUnlockChime();
                onDismissChestPrompt();
                onGoToReward();
              }}
              className="tactile-interactive inline-flex items-center gap-2 px-6 py-2.5 bg-[#A34232] hover:bg-[#823023] text-[#FAF5E8] font-serif-tc font-bold text-sm tracking-widest cursor-pointer whitespace-nowrap shadow-sm"
            >
              <Unlock className="w-4 h-4" />
              解鎖寶箱
              <ArrowRight className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* 完成六大關卡時浮現的半透明解鎖寶箱小視窗 */}
      {showChestPrompt && completedStations.length === 6 && (
        <div
          className="fixed inset-0 z-50 bg-[#1B1612]/42 backdrop-blur-[3px] flex items-center justify-center p-4"
          onClick={onDismissChestPrompt}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="map-chest-unlock-title"
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md bg-[#FAF6EC]/88 backdrop-blur-md border border-[#A34232]/45 shadow-[0_24px_48px_-16px_rgba(32,22,14,0.42)] p-6 space-y-4 animate-page-enter"
          >
            <div className="flex items-start justify-between gap-3 border-b border-[#593E2B]/18 pb-3">
              <div>
                <p className="text-[11px] tracking-[0.24em] text-[#A34232] font-serif-tc font-bold">
                  六道時光印記已全數集齊
                </p>
                <h3
                  id="map-chest-unlock-title"
                  className="font-serif-tc text-xl font-bold text-[#2C3332] mt-1"
                >
                  北埔客家典藏木箱已解鎖
                </h3>
              </div>
              <button
                type="button"
                onClick={() => {
                  soundEngine.playPageTurn();
                  onDismissChestPrompt();
                }}
                aria-label="關閉解鎖寶箱提示視窗"
                className="p-1 text-[#593E2B] hover:text-[#A34232] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="relative aspect-[4/3] w-full overflow-hidden border border-[#593E2B]/25 bg-[#F2EBE0]">
              <img
                src={ASSETS.keepsakeChestClosed}
                alt="雕有油桐花與古銅蝴蝶鎖扣的北埔客家樟木典藏寶箱"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>

            <p className="text-xs sm:text-sm text-[#4A3B2C] font-serif-tc leading-relaxed text-center">
              恭喜完成六大走讀關卡！立即開啟北埔客家雕花樟木寶箱，將沿途蒐集的六件小獎勵珍藏入匣。
            </p>

            <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => {
                  soundEngine.playUnlockChime();
                  onDismissChestPrompt();
                  onGoToReward();
                }}
                className="tactile-interactive flex-1 inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-[#A34232] hover:bg-[#823023] text-[#FAF5E8] font-serif-tc font-bold text-sm tracking-widest cursor-pointer shadow-sm"
              >
                <Gift className="w-4 h-4" />
                立即解鎖寶箱
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => {
                  soundEngine.playPageTurn();
                  onDismissChestPrompt();
                }}
                className="tactile-interactive px-4 py-2.5 border border-[#593E2B]/35 bg-[#FAF6EC]/90 hover:bg-[#EFE7D7] text-[#352315] font-serif-tc text-xs sm:text-sm font-bold cursor-pointer"
              >
                先留在地圖
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
