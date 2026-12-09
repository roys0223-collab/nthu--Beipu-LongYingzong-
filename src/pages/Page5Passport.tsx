import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight, Clock, Gift, Layers, Lock, Play, RotateCcw, Stamp } from 'lucide-react';
import {
  getStationLockReason,
  isStationUnlocked,
  STATIONS,
  StationId,
} from '../data/gameContent';
import {
  LayeredStampArtwork,
  STAMP_LAYERS,
} from '../components/LayeredStampArtwork';
import { soundEngine } from '../utils/sound';

interface Page5PassportProps {
  completedStations: StationId[];
  inProgressStationId: StationId | null;
  onDemoStamp: (id: StationId) => void;
  onJumpToStation: (id: StationId) => void;
  onGoToReward: () => void;
  onOpenScheduleModal: () => void;
  onNextPage: () => void;
}

export const Page5Passport: React.FC<Page5PassportProps> = ({
  completedStations,
  inProgressStationId,
  onDemoStamp,
  onJumpToStation,
  onGoToReward,
  onOpenScheduleModal,
  onNextPage,
}) => {
  const [selectedId, setSelectedId] = useState<StationId>(1);
  const [justStampedId, setJustStampedId] = useState<StationId | null>(null);
  const [highlightId, setHighlightId] = useState<StationId | null>(null);
  const [isReplaying, setIsReplaying] = useState(false);
  // 純視覺「六色套印成畫預覽／全色復刻落印」播放陣列（不直接篡改實際已闖關的 completedStations）
  const [demoPlaybackIds, setDemoPlaybackIds] = useState<StationId[] | null>(
    null
  );
  const timersRef = useRef<number[]>([]);

  const clearTimers = () => {
    timersRef.current.forEach((t) => window.clearTimeout(t));
    timersRef.current = [];
  };

  useEffect(() => {
    return () => clearTimers();
  }, []);

  const lockInfo = getStationLockReason(completedStations, inProgressStationId);
  const requiredStation =
    STATIONS.find((s) => s.id === lockInfo.requiredStationId) || STATIONS[0];

  const activeStampedList =
    demoPlaybackIds !== null ? demoPlaybackIds : completedStations;

  const selectedStation =
    STATIONS.find((s) => s.id === selectedId) || STATIONS[0];
  const selectedLayer =
    STAMP_LAYERS.find((l) => l.stationId === selectedId) || STAMP_LAYERS[0];
  const isSelectedCompleted = completedStations.includes(selectedId);
  const isSelectedUnlocked = isStationUnlocked(
    selectedId,
    completedStations,
    inProgressStationId
  );

  // 重播此色版落印：清空畫紙後，僅逐層重播目前「已破關集章」關卡的印版（將所選色版置於最後壓軸），尚未破關的關卡不會出現
  const handleReplayCompletedStamp = (id: StationId) => {
    if (!completedStations.includes(id)) {
      soundEngine.playWoodKnockWrong();
      return;
    }
    clearTimers();
    setHighlightId(null);
    setJustStampedId(null);
    setIsReplaying(true);
    setDemoPlaybackIds([]);
    onDemoStamp(id);

    const baseOrder: StationId[] = [2, 4, 5, 3, 1, 6];
    const earnedOrder = baseOrder.filter((stId) =>
      completedStations.includes(stId)
    );
    const sequence: StationId[] = [
      ...earnedOrder.filter((stId) => stId !== id),
      id,
    ];

    sequence.forEach((stId, idx) => {
      const t = window.setTimeout(() => {
        soundEngine.playStampThud();
        setJustStampedId(stId);
        setDemoPlaybackIds((prev) =>
          prev && prev.includes(stId) ? prev : [...(prev || []), stId]
        );
        if (idx === sequence.length - 1) {
          const chimeT = window.setTimeout(() => {
            soundEngine.playUnlockChime();
            setJustStampedId(null);
            setIsReplaying(false);
          }, 480);
          timersRef.current.push(chimeT);
        }
      }, 240 + idx * 440);
      timersRef.current.push(t);
    });
  };

  // 僅能預覽／重播目前「已經蓋過」的印章色版；未蓋完六章前無法預覽尚未獲得的色版
  const handlePlayEarnedLayers = () => {
    const baseOrder: StationId[] = [2, 4, 5, 3, 1, 6];
    const earnedSequence = baseOrder.filter((stId) =>
      completedStations.includes(stId)
    );
    if (earnedSequence.length === 0) {
      soundEngine.playWoodKnockWrong();
      return;
    }

    clearTimers();
    setHighlightId(null);
    setJustStampedId(null);
    setIsReplaying(true);
    setDemoPlaybackIds([]);

    earnedSequence.forEach((stId, idx) => {
      const t = window.setTimeout(() => {
        soundEngine.playStampThud();
        setSelectedId(stId);
        setJustStampedId(stId);
        setDemoPlaybackIds((prev) =>
          prev && prev.includes(stId) ? prev : [...(prev || []), stId]
        );
        if (idx === earnedSequence.length - 1) {
          const chimeT = window.setTimeout(() => {
            soundEngine.playUnlockChime();
            setJustStampedId(null);
            setIsReplaying(false);
          }, 480);
          timersRef.current.push(chimeT);
        }
      }, 240 + idx * 440);
      timersRef.current.push(t);
    });
  };

  return (
    <div className="animate-page-enter space-y-6">
      <div className="text-center max-w-2xl mx-auto space-y-2">
        <p className="text-xs tracking-[0.24em] text-[#4A6352] font-serif-tc font-semibold">
          集章規則 · 北埔文學通行證（六色套色印章）
        </p>
        <h2 className="font-serif-tc text-2xl sm:text-3xl font-bold text-[#2C3332] text-balance">
          六枚套色印章，層層疊印成一幅北埔畫卷
        </h2>
        <p className="text-sm text-[#555F5B]">
          完成每站任務後，請向現場工作人員或合作店家確認，由工作人員協助蓋章；六站印色套疊後，將浮現龍瑛宗、文學館與北埔山城的完整淡彩畫作。
        </p>
      </div>

      {/* 主舞台：左側套色明信片畫布 ＋ 右側六色印泥控台 */}
      <div className="xuan-paper archive-frame p-5 sm:p-8 space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
          {/* 左側：即時六色套印畫布 */}
          <div className="lg:col-span-7 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="font-serif-tc font-bold text-base sm:text-lg text-[#2C3332]">
                  北埔文學通行證 · 套色明信片畫布
                </p>
                <p className="text-xs text-[#5B6662]">
                  點擊右側尚未集章的關卡將直接前往闖關，已疊印的色版可點選檢視詳情
                </p>
              </div>
              <button
                type="button"
                disabled={completedStations.length === 0 || isReplaying}
                onClick={handlePlayEarnedLayers}
                className={`inline-flex items-center gap-1.5 px-4 py-2 font-serif-tc font-bold text-xs tracking-wider transition-colors whitespace-nowrap shrink-0 ${
                  completedStations.length > 0
                    ? 'bg-[#4A6352] hover:bg-[#3A5041] disabled:opacity-70 text-[#FAF6EC] cursor-pointer'
                    : 'bg-[#DDD8CC] text-[#767D79] border border-[#5A6762]/20 cursor-not-allowed'
                }`}
              >
                {completedStations.length >= 6 ? (
                  <>
                    <RotateCcw className="w-3.5 h-3.5" />
                    重播六色套印成畫
                  </>
                ) : completedStations.length > 0 ? (
                  <>
                    <Play className="w-3.5 h-3.5" />
                    重播已蓋 {completedStations.length} 色印章
                  </>
                ) : (
                  <>
                    <Lock className="w-3.5 h-3.5" />
                    尚未蓋章（蓋章後可預覽）
                  </>
                )}
              </button>
            </div>

            <LayeredStampArtwork
              stampedStations={activeStampedList}
              justStampedId={justStampedId}
              highlightStationId={highlightId}
            />

            {/* 完成六道關卡後直達「限量文學與北埔文化禮盒」解鎖寶箱按鈕 */}
            <div
              className={`p-4 border flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition-colors ${
                completedStations.length >= 6
                  ? 'bg-[#FAF3E3] border-[#A34232]/45 shadow-xs'
                  : 'bg-[#F2EFE5] border-[#5A6762]/25'
              }`}
            >
              <div className="space-y-0.5">
                <p className="font-serif-tc font-bold text-sm text-[#2C3332]">
                  {completedStations.length >= 6
                    ? '六道關卡全數完成・六色套印合璧成畫'
                    : `集滿六枚套色印章即可解鎖禮盒寶箱（目前 ${completedStations.length} / 6 關）`}
                </p>
                <p className="text-xs text-[#555F5B]">
                  {completedStations.length >= 6
                    ? '立即前往「限量文學與北埔文化禮盒」開啟典藏樟木寶箱。'
                    : '完成全部六個站點闖關並蓋章後，即可點擊右側按鈕直達禮盒解鎖寶箱。'}
                </p>
              </div>
              <button
                type="button"
                disabled={completedStations.length < 6}
                onClick={() => {
                  soundEngine.playUnlockChime();
                  onGoToReward();
                }}
                className={`inline-flex items-center justify-center gap-2 px-5 py-2.5 font-serif-tc font-bold text-xs sm:text-sm tracking-wider transition-colors whitespace-nowrap shrink-0 ${
                  completedStations.length >= 6
                    ? 'bg-[#A34232] hover:bg-[#823023] text-[#FAF6EC] cursor-pointer shadow-sm'
                    : 'bg-[#DDD8CC] text-[#767D79] border border-[#5A6762]/20 cursor-not-allowed'
                }`}
              >
                {completedStations.length >= 6 ? (
                  <>
                    <Gift className="w-4 h-4" />
                    <span>前往限量禮盒・解鎖寶箱</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                ) : (
                  <>
                    <Lock className="w-3.5 h-3.5" />
                    <span>完成六關後解鎖寶箱</span>
                  </>
                )}
              </button>
            </div>

            <p className="text-xs text-[#5A6662] leading-relaxed">
              重要提醒：本遊戲的套色印章僅為前導互動示意，不代表實際活動已完成集章。真正的集章仍以現場紙本通行證及工作人員確認為準。
            </p>
          </div>

          {/* 右側：六站色版印泥選擇與單站完成條件 */}
          <div className="lg:col-span-5 space-y-5">
            <div className="space-y-2.5">
              <div className="flex items-center justify-between text-xs text-[#58605C]">
                <span className="inline-flex items-center gap-1.5 font-serif-tc font-bold text-[#2C3332]">
                  <Layers className="w-3.5 h-3.5 text-[#4A6352]" />
                  六站套色印泥版位
                </span>
                <span className="tabular-nums font-semibold text-[#A34232]">
                  已套印 {activeStampedList.length} / 6 色
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                {STATIONS.map((st) => {
                  const layer = STAMP_LAYERS.find(
                    (l) => l.stationId === st.id
                  )!;
                  const stamped = completedStations.includes(st.id);
                  const unlocked = isStationUnlocked(
                    st.id,
                    completedStations,
                    inProgressStationId
                  );
                  const active = selectedId === st.id;
                  return (
                    <button
                      key={st.id}
                      type="button"
                      onClick={() => {
                        clearTimers();
                        setIsReplaying(false);
                        setJustStampedId(null);
                        setDemoPlaybackIds(null);
                        if (!stamped && unlocked) {
                          onJumpToStation(st.id);
                          return;
                        }
                        if (!unlocked) {
                          soundEngine.playWoodKnockWrong();
                        } else {
                          soundEngine.playPageTurn();
                        }
                        setSelectedId(st.id);
                      }}
                      onMouseEnter={() => {
                        if (!isReplaying && activeStampedList.includes(st.id)) {
                          setHighlightId(st.id);
                        }
                      }}
                      onMouseLeave={() => setHighlightId(null)}
                      className={`group p-3 text-left border focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A34232] ${
                        active
                          ? 'tactile-interactive border-2 border-[#A34232] bg-[#FCF9F1] shadow-xs cursor-pointer'
                          : !stamped && unlocked
                            ? 'tactile-interactive border-[#5A6762]/40 bg-[#F6F3EB] hover:bg-[#FCF9F1] hover:border-[#A34232]/75 cursor-pointer'
                            : stamped
                              ? 'tactile-interactive border-[#5A6762]/30 bg-[#F4F2EA] hover:bg-[#FAF6EC] hover:border-[#3E352B]/60 cursor-pointer'
                              : 'border-[#5A6762]/20 bg-[#ECEAE2]/75 opacity-75 cursor-not-allowed'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2 min-w-0">
                          <span
                            className="w-6 h-6 rounded-sm flex items-center justify-center font-serif-tc font-bold text-xs text-[#FAF6EC] shrink-0"
                            style={{
                              backgroundColor: stamped
                                ? layer.inkColor
                                : unlocked
                                  ? '#5A6762'
                                  : '#9BA6A1',
                            }}
                          >
                            {st.sealChar}
                          </span>
                          <span className="font-serif-tc font-bold text-xs sm:text-sm text-[#2C3332] truncate">
                            {st.shortName}
                          </span>
                        </div>
                        <span
                          className="text-[10px] font-bold shrink-0 inline-flex items-center gap-0.5"
                          style={{
                            color: stamped
                              ? layer.inkColor
                              : unlocked
                                ? '#A34232'
                                : '#757B78',
                          }}
                        >
                          {stamped ? (
                            active ? '檢視中' : '已疊印'
                          ) : unlocked ? (
                            <>
                              <span>前往闖關</span>
                              <ArrowRight className="w-2.5 h-2.5 transition-transform group-hover:translate-x-0.5" />
                            </>
                          ) : (
                            <>
                              <Lock className="w-2.5 h-2.5" />
                              待解鎖
                            </>
                          )}
                        </span>
                      </div>
                      <p className="text-[11px] text-[#5B6662] mt-1.5 truncate">
                        {layer.plateName}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 選中站點的詳細條件與闖關導引 */}
            <div className="p-5 bg-[#EFECE1] border border-[#5A6762]/28 space-y-3">
              <div className="flex items-center justify-between gap-2 text-xs">
                <span
                  className="font-serif-tc font-bold"
                  style={{ color: selectedLayer.inkColor }}
                >
                  {selectedStation.orderLabel} · {selectedLayer.plateName}
                </span>
                <span className="text-[#5B6662]">
                  印泥：{selectedLayer.inkName}
                </span>
              </div>

              <h3 className="font-serif-tc text-lg font-bold text-[#2C3332]">
                {selectedStation.name}
              </h3>

              <p className="text-xs text-[#4A6352] font-medium">
                此色版呈現畫面：{selectedLayer.artworkElement}
              </p>

              <p className="text-[11px] text-[#665C4E] font-serif-tc leading-relaxed">
                文本色源：{selectedLayer.literaryQuote}
              </p>

              <div className="pt-2 border-t border-[#5A6762]/18 space-y-1 text-xs sm:text-sm text-[#353D3B]">
                <p className="text-[11px] text-[#5B6662]">現場任務完成條件</p>
                <p className="leading-relaxed">
                  {selectedStation.stampCondition}
                </p>
              </div>

              <p className="text-xs text-[#555F5B]">
                紀念小物：
                <strong className="text-[#2C3332]">
                  {selectedStation.souvenir}
                </strong>
              </p>

              <div className="pt-2 flex flex-wrap gap-2">
                {isSelectedCompleted ? (
                  <>
                    <button
                      type="button"
                      onClick={() => handleReplayCompletedStamp(selectedStation.id)}
                      className="inline-flex items-center gap-1.5 px-4 py-2 text-[#FAF6EC] font-serif-tc font-bold text-xs tracking-wider cursor-pointer transition-opacity hover:opacity-90"
                      style={{ backgroundColor: selectedLayer.inkColor }}
                    >
                      <Stamp className="w-3.5 h-3.5" />
                      {isReplaying ? '已獲印章重播中…' : '重播此色版落印'}
                    </button>
                    <button
                      type="button"
                      onClick={() => onJumpToStation(selectedStation.id)}
                      className="px-3.5 py-2 border border-[#5A6762]/35 bg-[#F7F3EA] hover:bg-[#E7ECE8] text-[#2C3332] text-xs font-serif-tc cursor-pointer"
                    >
                      再次前往此關卡
                    </button>
                  </>
                ) : isSelectedUnlocked ? (
                  <button
                    type="button"
                    onClick={() => onJumpToStation(selectedStation.id)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-[#FAF6EC] font-serif-tc font-bold text-xs tracking-wider cursor-pointer transition-opacity hover:opacity-90"
                    style={{ backgroundColor: selectedLayer.inkColor }}
                  >
                    <Stamp className="w-3.5 h-3.5" />
                    前往{selectedStation.orderLabel}闖關並蓋章
                  </button>
                ) : (
                  <div className="w-full space-y-2">
                    <p className="inline-flex items-center gap-1.5 text-xs font-serif-tc text-[#8C2B1E]">
                      <Lock className="w-3.5 h-3.5 shrink-0" />
                      {lockInfo.detailText}
                    </p>
                    <button
                      type="button"
                      onClick={() => onJumpToStation(lockInfo.requiredStationId)}
                      className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#4A6352] hover:bg-[#3A5041] text-[#FAF6EC] font-serif-tc font-bold text-xs tracking-wider cursor-pointer transition-colors"
                    >
                      前往「{requiredStation.name}」闖關
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* 集章規則條列 */}
            <div className="space-y-2 text-xs sm:text-sm text-[#3F4845]">
              <p className="font-serif-tc font-bold text-[#4A6352]">
                通行證集章規則
              </p>
              <ul className="space-y-1.5 leading-relaxed">
                <li>・每完成一站即可領取該站紀念小物並加蓋一色印版。</li>
                <li>・六站完成後，即可疊印出完整的龍瑛宗與北埔套色紀念畫。</li>
                <li>
                  ・完整走讀參與者集滿六章並於規定時間內返回龍瑛宗文學館，即符合限量禮盒兌換資格。
                </li>
              </ul>
            </div>

            <div className="space-y-2.5">
              <button
                type="button"
                onClick={() => {
                  soundEngine.playPageTurn();
                  onOpenScheduleModal();
                }}
                className="tactile-interactive w-full py-2.5 border border-[#4A6352]/45 bg-[#FAF6EC] hover:bg-[#E7ECE8] text-[#254436] font-serif-tc font-bold text-xs sm:text-sm tracking-widest inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <Clock className="w-4 h-4" />
                查看時間與路線提醒（小視窗）
              </button>

              <button
                type="button"
                onClick={() => {
                  soundEngine.playPageTurn();
                  onNextPage();
                }}
                className="tactile-interactive w-full py-3 bg-[#4A6352] hover:bg-[#3A5041] text-[#FAF6EC] font-serif-tc font-bold text-sm tracking-widest inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                前往限量禮盒寶箱
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
