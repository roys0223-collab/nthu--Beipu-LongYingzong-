import { useEffect, useState } from 'react';
import {
  Bookmark,
  ChevronLeft,
  ChevronRight,
  Clock,
  Coffee,
  RotateCcw,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { ASSETS } from './data/assets';
import { COASTER_PHRASES, COASTER_THEMES } from './data/coasterPhrases';
import { isStationUnlocked, StationId } from './data/gameContent';
import { GameProgressState } from './types';
import { Page1Cover } from './pages/Page1Cover';
import { Page2Video } from './pages/Page2Video';
import { Page2Story } from './pages/Page2Story';
import { Page3Modes } from './pages/Page3Modes';
import { Page4Map } from './pages/Page4Map';
import { Page5Passport } from './pages/Page5Passport';
import { Page7Reward } from './pages/Page7Reward';
import { Page8Complete } from './pages/Page8Complete';
import { CustomCoasterArtwork } from './components/CustomCoasterArtwork';
import { GameBackdrop } from './components/GameBackdrop';
import { ScheduleReminderModal } from './components/ScheduleReminderModal';
import { BGM_TRACK_LABELS, BgmSceneId, soundEngine } from './utils/sound';

const TOTAL_PAGES = 8;

const CHAPTER_NAV = [
  { page: 2, label: '前導短片' },
  { page: 3, label: '任務背景' },
  { page: 4, label: '六大關卡' },
  { page: 5, label: '集章規則' },
  { page: 8, label: '實地報名' },
];

const INITIAL_STATE: GameProgressState = {
  currentPage: 6,
  selectedMode: null,
  completedStations: [],
  characterResult: null,
  collectedFortune: null,
  customCoaster: {
    phraseId: COASTER_PHRASES[0].id,
    themeId: 'celadon',
    customName: '',
    confirmed: false,
  },
  votedRiceCakeId: null,
  photoCaptured: false,
  rewardUnlocked: true,
  registration: null,
};

const RESTART_STATE: GameProgressState = {
  ...INITIAL_STATE,
  currentPage: 1,
  rewardUnlocked: false,
};

export default function App() {
  const [state, setState] = useState<GameProgressState>(INITIAL_STATE);
  const [activeStationId, setActiveStationId] = useState<StationId | null>(null);
  const [inProgressStationId, setInProgressStationId] =
    useState<StationId | null>(null);
  const [soundOn, setSoundOn] = useState<boolean>(true);
  const [fortuneModalOpen, setFortuneModalOpen] = useState<boolean>(false);
  const [coasterModalOpen, setCoasterModalOpen] = useState<boolean>(false);
  const [scheduleModalOpen, setScheduleModalOpen] = useState<boolean>(false);
  const [showMapChestPrompt, setShowMapChestPrompt] = useState<boolean>(false);

  const goToPage = (page: number) => {
    const clamped = Math.max(1, Math.min(TOTAL_PAGES, page));

    if (clamped !== state.currentPage) {
      if (state.currentPage === 2) {
        soundEngine.suspendBgmForMedia(false);
      }
      soundEngine.playPageTurn();
      setActiveStationId(null);
      setState((prev) => ({ ...prev, currentPage: clamped }));
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (clamped === 4 && activeStationId !== null) {
      soundEngine.playPageTurn();
      setActiveStationId(null);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleSelectStation = (id: StationId | null) => {
    if (id !== null && !state.completedStations.includes(id)) {
      setInProgressStationId(id);
    }
    setActiveStationId(id);
  };

  const jumpToStation = (id: StationId) => {
    if (!isStationUnlocked(id, state.completedStations, inProgressStationId)) {
      soundEngine.playWoodKnockWrong();
      return;
    }
    soundEngine.suspendBgmForMedia(false);
    soundEngine.playPageTurn();
    handleSelectStation(id);
    setState((prev) => ({ ...prev, currentPage: 4 }));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // 開篇頁（封面、前導短片待播、任務背景）共用山城序曲配樂；第四頁進關卡則播各站專屬主題曲
  const currentBgmScene: BgmSceneId =
    state.currentPage === 4 && activeStationId !== null
      ? (`station${activeStationId}` as BgmSceneId)
      : state.currentPage <= 3
        ? 'page1'
        : state.currentPage === 4
          ? 'page4'
          : state.currentPage === 5
            ? 'page5'
            : state.currentPage === 6
              ? 'page7'
              : 'page8';

  // 瀏覽器自動播放規範：於使用者首次點擊或按鍵時安全喚醒音訊引擎
  useEffect(() => {
    const handleFirstGesture = () => {
      soundEngine.unlock();
    };
    window.addEventListener('pointerdown', handleFirstGesture, { passive: true });
    window.addEventListener('keydown', handleFirstGesture, { passive: true });
    return () => {
      window.removeEventListener('pointerdown', handleFirstGesture);
      window.removeEventListener('keydown', handleFirstGesture);
    };
  }, []);

  // 依目前頁面與關卡自動切換對應主題配樂
  useEffect(() => {
    soundEngine.setSceneBgm(currentBgmScene);
  }, [currentBgmScene, soundOn]);

  const handleToggleSound = () => {
    const next = !soundOn;
    soundEngine.setEnabled(next);
    setSoundOn(next);
    if (next) {
      soundEngine.playPageTurn();
    }
  };

  const handleCompleteStation = (id: StationId) => {
    setInProgressStationId((curr) => (curr === id ? null : curr));
    const alreadyHas = state.completedStations.includes(id);
    if (!alreadyHas && state.completedStations.length === 5) {
      setShowMapChestPrompt(true);
    }
    setState((prev) => ({
      ...prev,
      completedStations: prev.completedStations.includes(id)
        ? prev.completedStations
        : [...prev.completedStations, id].sort((a, b) => a - b),
    }));
  };

  const handleRestart = () => {
    soundEngine.suspendBgmForMedia(false);
    soundEngine.playDoorOpen();
    setFortuneModalOpen(false);
    setCoasterModalOpen(false);
    setScheduleModalOpen(false);
    setShowMapChestPrompt(false);
    setActiveStationId(null);
    setInProgressStationId(null);
    setState(RESTART_STATE);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="relative isolate min-h-screen flex flex-col text-[#2C3332]">
      {/* 全站背景：北埔水墨山嵐、文學館屋脊、飄散手稿與時光羅盤經緯弧線 */}
      <GameBackdrop />

      {/* 頂部淡彩水墨手札導覽列（簡潔三區結構） */}
      <header className="sticky top-0 z-40 bg-[#F7F3EA]/88 backdrop-blur-sm border-b border-[#5A6762]/25">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-6">
          {/* 左區：品牌單行文字標誌 */}
          <button
            type="button"
            onClick={() => goToPage(1)}
            className="font-serif-tc text-base sm:text-lg font-bold tracking-wider text-[#2C3332] hover:text-[#A34232] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            品味北埔｜時光解密檔案
          </button>

          {/* 中區：5 個單行章節導覽 */}
          <nav
            aria-label="遊戲章節導覽"
            className="hidden lg:flex items-center gap-6 text-sm text-[#555F5B]"
          >
            {CHAPTER_NAV.map((item) => {
              const active = state.currentPage === item.page;
              return (
                <button
                  key={item.page}
                  type="button"
                  onClick={() => goToPage(item.page)}
                  className={`py-1 font-serif-tc transition-colors whitespace-nowrap shrink-0 cursor-pointer border-b-2 ${
                    active
                      ? 'border-[#A34232] text-[#A34232] font-bold'
                      : 'border-transparent hover:text-[#2C3332] hover:border-[#5A6762]/40'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* 右區：進度、祈福籤查看（如有）與單一主要操作 */}
          <div className="flex items-center gap-3 shrink-0">
            <span className="text-xs sm:text-sm font-serif-tc font-bold text-[#4A6352] tabular-nums whitespace-nowrap">
              {state.currentPage} / {TOTAL_PAGES}
            </span>

            {state.collectedFortune && (
              <button
                type="button"
                onClick={() => {
                  soundEngine.playPageTurn();
                  setFortuneModalOpen(true);
                }}
                aria-label="查看已收藏的電子祈福籤"
                className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-serif-tc font-bold border border-[#A34232]/45 text-[#A34232] bg-[#A34232]/8 hover:bg-[#A34232] hover:text-[#FAF6EC] transition-colors cursor-pointer whitespace-nowrap"
              >
                <Bookmark className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">我的祈福籤</span>
              </button>
            )}

            {state.customCoaster.confirmed && (
              <button
                type="button"
                onClick={() => {
                  soundEngine.playPageTurn();
                  setCoasterModalOpen(true);
                }}
                aria-label="查看已收藏的客製文學杯墊"
                className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-serif-tc font-bold border border-[#2C5B44]/45 text-[#2C5B44] bg-[#2C5B44]/8 hover:bg-[#2C5B44] hover:text-[#FAF6EC] transition-colors cursor-pointer whitespace-nowrap"
              >
                <Coffee className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">我的杯墊</span>
              </button>
            )}

            <button
              type="button"
              onClick={handleToggleSound}
              aria-label={
                soundOn
                  ? `關閉音樂與音效（目前曲目：${BGM_TRACK_LABELS[currentBgmScene]}）`
                  : '開啟音樂與互動音效'
              }
              title={
                soundOn
                  ? `目前配樂：《${BGM_TRACK_LABELS[currentBgmScene]}》・點擊關閉音效`
                  : '開啟音樂與互動音效'
              }
              className="p-2 text-[#555F5B] hover:text-[#2C3332] transition-colors cursor-pointer"
            >
              {soundOn ? (
                <Volume2 className="w-4 h-4" />
              ) : (
                <VolumeX className="w-4 h-4 opacity-55" />
              )}
            </button>

            <button
              type="button"
              onClick={handleRestart}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-serif-tc font-bold bg-[#384644] hover:bg-[#A34232] text-[#FAF6EC] transition-colors cursor-pointer whitespace-nowrap"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>重新開始</span>
            </button>
          </div>
        </div>

        {/* 細緻淡彩青磁進度線 */}
        <div className="h-[2px] bg-[#D9E1DD] w-full">
          <div
            className="h-full bg-[#4A6352] transition-all duration-300"
            style={{ width: `${(state.currentPage / TOTAL_PAGES) * 100}%` }}
          />
        </div>
      </header>

      {/* 主內容畫布 */}
      <main className="relative z-10 flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-9">
        {/* 於實地走讀報名頁（第 8 頁）頂部顯示全景橫幅：龍瑛宗文學館 × 微雨北埔老街與龍瑛宗 × 金廣福與姜阿新洋樓 */}
        {state.currentPage === 8 && (
          <figure className="xuan-paper archive-frame p-1.5 sm:p-2 mb-6 sm:mb-7">
            <div className="relative w-full aspect-[2100/520] overflow-hidden border border-[#5A6762]/30 bg-[#EFE9DA]">
              <img
                src={ASSETS.topScrollBanner}
                alt="品味北埔台灣懷舊水墨長卷：由左至右串聯龍瑛宗文學館、撐傘漫步微雨北埔老街的龍瑛宗身影，以及金廣福公館與姜阿新洋樓"
                referrerPolicy="no-referrer"
                loading="eager"
                decoding="async"
                draggable={false}
                className="w-full h-full object-cover object-center block"
              />
              <div
                aria-hidden="true"
                className="absolute inset-x-0 bottom-0 h-[44%] bg-gradient-to-t from-[#232C2A]/68 via-[#232C2A]/22 to-transparent pointer-events-none"
              />
              <figcaption className="absolute inset-x-3 sm:inset-x-5 bottom-2 sm:bottom-3 flex items-end justify-between gap-3 pointer-events-none">
                <div className="min-w-0">
                  <p className="font-serif-tc text-[11px] sm:text-xs tracking-[0.22em] text-[#EFE9D8]/90 truncate">
                    龍瑛宗文學館 · 微雨北埔老街 · 金廣福與姜阿新洋樓
                  </p>
                  <p className="font-serif-tc text-sm sm:text-base font-bold tracking-[0.14em] text-[#FAF6EC] truncate mt-0.5">
                    品味北埔：龍瑛宗的時光解密長卷
                  </p>
                </div>
                <span className="hidden sm:inline-flex items-center justify-center px-2 py-0.5 border border-[#FAF6EC]/65 bg-[#A34232]/85 text-[#FAF6EC] font-serif-tc text-[11px] font-bold tracking-[0.2em] shrink-0">
                  實地報名
                </span>
              </figcaption>
            </div>
          </figure>
        )}

        {state.currentPage === 1 && (
          <Page1Cover onOpenArchive={() => goToPage(2)} />
        )}
        {state.currentPage === 2 && (
          <Page2Video
            soundEnabled={soundOn}
            onContinue={() => goToPage(3)}
          />
        )}
        {state.currentPage === 3 && (
          <Page2Story
            completedStations={state.completedStations}
            onAcceptMission={() => goToPage(4)}
          />
        )}
        {state.currentPage === 4 && (
          <Page4Map
            activeStationId={activeStationId}
            inProgressStationId={inProgressStationId}
            onSelectStation={handleSelectStation}
            completedStations={state.completedStations}
            characterResult={state.characterResult}
            collectedFortune={state.collectedFortune}
            customCoaster={state.customCoaster}
            votedRiceCakeId={state.votedRiceCakeId}
            photoCaptured={state.photoCaptured}
            onCompleteStation={handleCompleteStation}
            onSaveCharacter={(res) =>
              setState((prev) => ({ ...prev, characterResult: res }))
            }
            onCollectFortune={(fortune) =>
              setState((prev) => ({ ...prev, collectedFortune: fortune }))
            }
            onUpdateCoaster={(coaster) =>
              setState((prev) => ({ ...prev, customCoaster: coaster }))
            }
            onVoteRiceCake={(id) =>
              setState((prev) => ({ ...prev, votedRiceCakeId: id }))
            }
            onCapturePhoto={() =>
              setState((prev) => ({ ...prev, photoCaptured: true }))
            }
            onNextPage={() => goToPage(5)}
            onGoToReward={() => goToPage(6)}
            showChestPrompt={showMapChestPrompt}
            onDismissChestPrompt={() => setShowMapChestPrompt(false)}
          />
        )}
        {state.currentPage === 5 && (
          <Page5Passport
            completedStations={state.completedStations}
            inProgressStationId={inProgressStationId}
            onDemoStamp={handleCompleteStation}
            onJumpToStation={jumpToStation}
            onGoToReward={() => goToPage(6)}
            onOpenScheduleModal={() => setScheduleModalOpen(true)}
            onNextPage={() => goToPage(6)}
          />
        )}
        {state.currentPage === 6 && (
          <Page7Reward
            state={state}
            onUnlockReward={() =>
              setState((prev) => ({ ...prev, rewardUnlocked: true }))
            }
            onNextPage={() => goToPage(7)}
          />
        )}
        {state.currentPage === 7 && (
          <Page8Complete
            state={state}
            onGoToRules={() => goToPage(8)}
            onGoToMap={() => goToPage(4)}
            onJumpToStation={jumpToStation}
            onRestartGame={handleRestart}
            onOpenFortuneModal={() => setFortuneModalOpen(true)}
            onOpenCoasterModal={() => setCoasterModalOpen(true)}
          />
        )}
        {state.currentPage === 8 && (
          <Page3Modes
            state={state}
            onSelectMode={(mode) =>
              setState((prev) => ({ ...prev, selectedMode: mode }))
            }
            onSubmitRegistration={(record) =>
              setState((prev) => ({ ...prev, registration: record }))
            }
            onGoToArchive={() => goToPage(7)}
            onRestartGame={handleRestart}
          />
        )}

        {/* 底部上一頁／下一頁翻頁控制（全頁可用） */}
        {state.currentPage > 1 && (
          <nav
            aria-label="頁面切換"
            className="mt-8 pt-5 border-t border-[#5A6762]/22 flex items-center justify-between gap-4"
          >
            <button
              type="button"
              onClick={() => goToPage(state.currentPage - 1)}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 border border-[#5A6762]/35 bg-[#F7F3EA] hover:bg-[#E7ECE8] text-[#2C3332] font-serif-tc font-bold text-sm cursor-pointer transition-colors whitespace-nowrap"
            >
              <ChevronLeft className="w-4 h-4" />
              上一頁
            </button>

            <div className="flex items-center gap-1.5">
              {Array.from({ length: TOTAL_PAGES }).map((_, idx) => {
                const p = idx + 1;
                const active = p === state.currentPage;
                return (
                  <button
                    key={p}
                    type="button"
                    onClick={() => goToPage(p)}
                    aria-label={`前往第 ${p} 頁`}
                    className={`h-2 transition-all cursor-pointer ${
                      active
                        ? 'w-7 bg-[#4A6352]'
                        : 'w-2 bg-[#5A6762]/30 hover:bg-[#5A6762]/60'
                    }`}
                  />
                );
              })}
            </div>

            {state.currentPage < TOTAL_PAGES ? (
              <button
                type="button"
                onClick={() => goToPage(state.currentPage + 1)}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 border border-[#5A6762]/35 bg-[#F7F3EA] hover:bg-[#E7ECE8] text-[#2C3332] font-serif-tc font-bold text-sm cursor-pointer transition-colors whitespace-nowrap"
              >
                {state.currentPage === 7 ? '前往實地報名' : '下一頁'}
                <ChevronRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                type="button"
                onClick={handleRestart}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-[#384644] hover:bg-[#A34232] text-[#FAF6EC] font-serif-tc font-bold text-sm cursor-pointer transition-colors whitespace-nowrap"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                回到封面
              </button>
            )}
          </nav>
        )}
        {/* 每一頁下方常駐：隨時開啟「掌握場次節奏，從容漫遊北埔山城」提醒小視窗按鈕 */}
        <div className="mt-6 flex justify-center">
          <button
            type="button"
            onClick={() => {
              soundEngine.playPageTurn();
              setScheduleModalOpen(true);
            }}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-[13px] font-serif-tc font-bold text-[#254436] bg-[#FAF6EC]/95 hover:bg-[#254436] hover:text-[#FAF6EC] border border-[#254436]/35 shadow-xs transition-colors cursor-pointer whitespace-nowrap"
          >
            <Clock className="w-3.5 h-3.5 shrink-0" />
            <span>場次節奏與路線提醒</span>
          </button>
        </div>
      </main>

      {/* 簡潔靜謐頁尾 */}
      <footer className="relative z-10 border-t border-[#5A6762]/22 bg-[#EAE5D9]/80 backdrop-blur-[2px] py-5 px-4 text-center text-xs text-[#555F5B]">
        <p className="font-serif-tc">
          品味北埔：龍瑛宗的時光解密檔案 · 實境走讀活動前導說明互動網頁
        </p>
        <p className="mt-1 opacity-85">
          本遊戲為活動前導體驗，非實際線上集章與兌獎系統；實際集章與禮盒兌換以現場紙本通行證及工作人員確認為準。
        </p>
      </footer>

      {/* 掌握場次節奏，從容漫遊北埔山城 — 全頁可隨時查看提醒小視窗 */}
      <ScheduleReminderModal
        isOpen={scheduleModalOpen}
        onClose={() => setScheduleModalOpen(false)}
      />

      {/* 收藏電子祈福籤檢視彈窗（古早味木刻雕版復古高級質感） */}
      {fortuneModalOpen && state.collectedFortune && (
        <div
          className="fixed inset-0 z-50 bg-[#18100A]/80 backdrop-blur-[3px] flex items-center justify-center p-4"
          onClick={() => setFortuneModalOpen(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="collected-fortune-title"
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md bg-gradient-to-b from-[#7E2317] via-[#942B1D] to-[#6F1E13] p-2.5 shadow-[0_28px_60px_-14px_rgba(15,8,3,0.72)] border border-[#D4AE66]/55 animate-page-enter"
          >
            <div
              className="relative border-2 border-[#8D291C] p-6 space-y-4 overflow-hidden"
              style={{
                background:
                  'linear-gradient(168deg, #FCF2D7 0%, #F4E1B6 55%, #EAD09B 100%)',
                boxShadow:
                  'inset 0 0 24px rgba(112, 66, 20, 0.22), inset 0 1px 0 rgba(255,250,234,0.75)',
              }}
            >
              {/* 雕版細金內框與四角回紋裝飾 */}
              <div
                aria-hidden="true"
                className="absolute inset-2 border border-[#B88B3F]/55 pointer-events-none"
              />
              <span
                aria-hidden="true"
                className="absolute top-2 left-2 w-3.5 h-3.5 border-t-2 border-l-2 border-[#942B1D]/80 pointer-events-none"
              />
              <span
                aria-hidden="true"
                className="absolute top-2 right-2 w-3.5 h-3.5 border-t-2 border-r-2 border-[#942B1D]/80 pointer-events-none"
              />
              <span
                aria-hidden="true"
                className="absolute bottom-2 left-2 w-3.5 h-3.5 border-b-2 border-l-2 border-[#942B1D]/80 pointer-events-none"
              />
              <span
                aria-hidden="true"
                className="absolute bottom-2 right-2 w-3.5 h-3.5 border-b-2 border-r-2 border-[#942B1D]/80 pointer-events-none"
              />

              <div className="relative z-10 flex items-start justify-between gap-2 border-b border-[#942B1D]/30 pb-3.5">
                <div>
                  <p className="text-[11px] tracking-[0.26em] text-[#8E2517] font-serif-tc font-bold">
                    北埔慈天宮 · 雕版祈福籤
                  </p>
                  <h3
                    id="collected-fortune-title"
                    className="font-serif-tc text-xl sm:text-2xl font-black text-[#4A1C12] mt-1 tracking-wider"
                  >
                    {state.collectedFortune.slip.number}｜
                    {state.collectedFortune.slip.title}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setFortuneModalOpen(false)}
                  aria-label="關閉祈福籤視窗"
                  className="p-1 text-[#6A3C1E] hover:text-[#942B1D] cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="relative z-10 text-xs text-[#6B431F] font-serif-tc flex items-center justify-between">
                <span>祈願主題：{state.collectedFortune.topicLabel}</span>
                <span>走讀遊戲祈福籤・非廟方正式籤詩</span>
              </div>

              {/* 傳統朱絲欄雕版詩句匣 */}
              <div className="relative z-10 py-5 px-4 bg-[#F9ECCB]/85 border-y-2 border-[#942B1D]/45 text-center font-serif-tc text-lg sm:text-xl font-bold text-[#471B10] tracking-[0.24em] space-y-1.5 shadow-inner">
                {state.collectedFortune.slip.poem.map((line, i) => (
                  <p key={i}>{line}</p>
                ))}
                <span
                  aria-hidden="true"
                  className="absolute bottom-2 right-2.5 w-6 h-6 border border-[#942B1D]/85 bg-[#942B1D] text-[#FCF1D4] text-[10px] font-bold flex items-center justify-center leading-none -rotate-6 select-none"
                >
                  慈印
                </span>
              </div>

              <div className="relative z-10 space-y-2.5 text-sm text-[#3A2212] leading-relaxed font-serif-tc">
                <p>
                  <strong className="text-[#8E2517]">主題解讀：</strong>
                  {
                    state.collectedFortune.slip.topicAngles[
                      state.collectedFortune.topicId
                    ]
                  }
                </p>
                <p className="text-xs text-[#5E3C1E]">
                  <strong>生活提醒：</strong>
                  {state.collectedFortune.slip.lifeReminder}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setFortuneModalOpen(false)}
                className="relative z-10 w-full py-2.5 bg-[#7E2317] hover:bg-[#641A10] text-[#FCF1D4] border border-[#D4AE66]/45 font-serif-tc font-bold text-sm tracking-[0.24em] cursor-pointer transition-colors"
              >
                收進手札
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 收藏客製文學杯墊檢視彈窗 */}
      {coasterModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-[#1B120B]/75 backdrop-blur-[2px] flex items-center justify-center p-4"
          onClick={() => setCoasterModalOpen(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="collected-coaster-title"
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md bg-[#344A3D] p-2.5 shadow-2xl animate-page-enter"
          >
            <div className="bg-[#FAF4E8] border-2 border-[#253A2E] p-5 sm:p-6 space-y-4">
              <div className="flex items-start justify-between gap-2 border-b border-[#593E2B]/25 pb-3">
                <div>
                  <p className="text-[11px] tracking-widest text-[#2C5B44] font-serif-tc font-bold">
                    品味北埔 · 三十九號北埔擂茶 · 典藏杯墊
                  </p>
                  <h3
                    id="collected-coaster-title"
                    className="font-serif-tc text-xl font-black text-[#352315] mt-1"
                  >
                    {state.customCoaster.customName.trim()
                      ? `${state.customCoaster.customName.trim()} 的專屬文學杯墊`
                      : '我的專屬文學杯墊'}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setCoasterModalOpen(false)}
                  aria-label="關閉杯墊視窗"
                  className="p-1 text-[#593E2B] hover:text-[#9B3526] cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="flex justify-center">
                <CustomCoasterArtwork
                  coasterState={state.customCoaster}
                  showTableBackdrop
                  size="md"
                />
              </div>

              {(() => {
                const phrase =
                  COASTER_PHRASES.find(
                    (p) => p.id === state.customCoaster.phraseId
                  ) || COASTER_PHRASES[0];
                const theme =
                  COASTER_THEMES.find(
                    (t) => t.id === state.customCoaster.themeId
                  ) || COASTER_THEMES[0];
                return (
                  <div className="p-3 bg-[#F2E9D6] border border-[#593E2B]/20 text-xs text-[#4A3828] space-y-1">
                    <p className="font-serif-tc font-bold text-[#2F2116]">
                      題句：「{phrase.phrase}」（{phrase.workTitle}）
                    </p>
                    <p>
                      色韻：{theme.name} · 落款：
                      {state.customCoaster.customName.trim() || '時光旅人'}
                    </p>
                  </div>
                );
              })()}

              <button
                type="button"
                onClick={() => setCoasterModalOpen(false)}
                className="w-full py-2.5 bg-[#254436] hover:bg-[#1B3328] text-[#FAF5E8] font-serif-tc font-bold text-sm tracking-widest cursor-pointer"
              >
                收進手札
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
