import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Calendar,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  Edit3,
  Mail,
  MapPin,
  Minus,
  Phone,
  Plus,
  RotateCcw,
  Send,
  User,
  Users,
  X,
} from 'lucide-react';
import {
  CHARACTER_PROFILES,
  PARTICIPATION_MODES,
} from '../data/gameContent';
import {
  GameProgressState,
  RegistrationRecord,
} from '../types';
import { soundEngine } from '../utils/sound';

interface Page3ModesProps {
  state: GameProgressState;
  onSelectMode: (mode: 'full' | 'free') => void;
  onSubmitRegistration: (record: RegistrationRecord) => void;
  onGoToArchive: () => void;
  onRestartGame: () => void;
}

const WEEKDAY_LABELS = ['日', '一', '二', '三', '四', '五', '六'] as const;

const INTEREST_OPTIONS = [
  '龍瑛宗文學館導覽',
  '北埔慈天宮祈福巡禮',
  '三十九號北埔擂茶 DIY',
  '鄒記菜包與客家米食',
  '姜阿新洋樓＆金廣福公館',
  '鄧南光影像紀念館',
] as const;

const MIN_YEAR = 2026;
const MIN_MONTH = 11; // 0-indexed: 11 = December 2026
const MAX_YEAR = 2027;
const MAX_MONTH = 5; // June 2027
const TODAY_ISO = '2026-12-06';

function toIsoDate(year: number, monthIndex: number, day: number): string {
  const m = String(monthIndex + 1).padStart(2, '0');
  const d = String(day).padStart(2, '0');
  return `${year}-${m}-${d}`;
}

function formatChineseDateWithWeekday(isoDate: string): {
  display: string;
  weekdayIndex: number;
  isWeekend: boolean;
} {
  const [y, m, d] = isoDate.split('-').map(Number);
  const dt = new Date(y, (m || 1) - 1, d || 1);
  const weekdayIndex = dt.getDay();
  const isWeekend = weekdayIndex === 0 || weekdayIndex === 6;
  return {
    display: `${y}/${String(m).padStart(2, '0')}/${String(d).padStart(2, '0')}（${WEEKDAY_LABELS[weekdayIndex]}）`,
    weekdayIndex,
    isWeekend,
  };
}

function getDeterministicSeats(isoDate: string): number {
  const [y, m, d] = isoDate.split('-').map(Number);
  return 5 + ((y + m * 3 + d * 7) % 11); // 5..15 席
}

export const Page3Modes: React.FC<Page3ModesProps> = ({
  state,
  onSelectMode,
  onSubmitRegistration,
  onGoToArchive,
  onRestartGame,
}) => {
  const activeMode: 'full' | 'free' = state.selectedMode ?? 'full';
  const existing = state.registration;

  const [inspectingRule, setInspectingRule] = useState<'full' | 'free' | null>(
    null
  );
  const [isEditingReceipt, setIsEditingReceipt] = useState<boolean>(false);

  // 互動月曆狀態（預設顯示 2026 年 12 月，預設選取下一個週六 2026-12-12）
  const [viewYear, setViewYear] = useState<number>(2026);
  const [viewMonth, setViewMonth] = useState<number>(11); // 0-indexed (11 = 12月)
  const [selectedDateIso, setSelectedDateIso] = useState<string>('2026-12-12');

  const [sessionSlot, setSessionSlot] = useState<'morning' | 'afternoon'>(
    existing?.sessionSlot === 'afternoon' ? 'afternoon' : 'morning'
  );
  const [participants, setParticipants] = useState<number>(
    existing?.participants ?? 2
  );
  const [name, setName] = useState<string>(
    existing?.name || state.customCoaster.customName.trim() || ''
  );
  const [phone, setPhone] = useState<string>(existing?.phone ?? '');
  const [email, setEmail] = useState<string>(existing?.email ?? '');
  const [interests, setInterests] = useState<string[]>(
    existing?.interests?.length
      ? existing.interests
      : ['龍瑛宗文學館導覽', '三十九號北埔擂茶 DIY', '姜阿新洋樓＆金廣福公館']
  );
  const [notes, setNotes] = useState<string>(existing?.notes ?? '');
  const [agreedNotice, setAgreedNotice] = useState<boolean>(Boolean(existing));
  const [errors, setErrors] = useState<Record<string, string>>({});

  const modes = [PARTICIPATION_MODES.full, PARTICIPATION_MODES.free];
  const matchedProfile = state.characterResult
    ? CHARACTER_PROFILES[state.characterResult]
    : null;

  const calendarCells = useMemo(() => {
    const firstWeekday = new Date(viewYear, viewMonth, 1).getDay();
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
    const cells: Array<{
      iso: string;
      day: number;
      weekday: number;
      isPast: boolean;
      isWeekend: boolean;
      seats: number;
    } | null> = [];

    for (let i = 0; i < firstWeekday; i++) {
      cells.push(null);
    }
    for (let d = 1; d <= daysInMonth; d++) {
      const iso = toIsoDate(viewYear, viewMonth, d);
      const weekday = (firstWeekday + d - 1) % 7;
      cells.push({
        iso,
        day: d,
        weekday,
        isPast: iso < TODAY_ISO,
        isWeekend: weekday === 0 || weekday === 6,
        seats: getDeterministicSeats(iso),
      });
    }
    return cells;
  }, [viewYear, viewMonth]);

  const canGoPrevMonth =
    viewYear > MIN_YEAR || (viewYear === MIN_YEAR && viewMonth > MIN_MONTH);
  const canGoNextMonth =
    viewYear < MAX_YEAR || (viewYear === MAX_YEAR && viewMonth < MAX_MONTH);

  const handleShiftMonth = (delta: -1 | 1) => {
    if (delta === -1 && !canGoPrevMonth) return;
    if (delta === 1 && !canGoNextMonth) return;
    soundEngine.playPageTurn();
    const nextDate = new Date(viewYear, viewMonth + delta, 1);
    setViewYear(nextDate.getFullYear());
    setViewMonth(nextDate.getMonth());
  };

  const selectedDateInfo = formatChineseDateWithWeekday(selectedDateIso);
  const selectedDateSeats = getDeterministicSeats(selectedDateIso);

  const handleSelectMode = (mode: 'full' | 'free') => {
    soundEngine.playPageTurn();
    onSelectMode(mode);
    setErrors({});
  };

  const toggleInterest = (item: string) => {
    soundEngine.playPageTurn();
    setInterests((prev) =>
      prev.includes(item) ? prev.filter((i) => i !== item) : [...prev, item]
    );
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const nextErrors: Record<string, string> = {};

    if (!selectedDateIso || !selectedDateInfo.isWeekend) {
      nextErrors.date = '僅開放選擇週末假日（週六、週日），請重新於月曆點選';
    }
    if (!name.trim()) {
      nextErrors.name = '請填寫報名人姓名或稱呼';
    }
    if (activeMode === 'full') {
      const digits = phone.replace(/\D/g, '');
      if (digits.length < 9) {
        nextErrors.phone = '請填寫正確的聯絡手機號碼（如 0912-345-678）';
      }
    }
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      nextErrors.email = '請填寫有效的電子信箱，以接收行前通知與通行證資訊';
    }
    if (!agreedNotice) {
      nextErrors.agreedNotice = '請先勾選確認走讀活動行前須知';
    }

    if (Object.keys(nextErrors).length > 0) {
      soundEngine.playWoodKnockWrong();
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    soundEngine.playUnlockChime();

    const dateLabel = selectedDateInfo.display;

    const sessionLabel =
      activeMode === 'full'
        ? sessionSlot === 'morning'
          ? '上午場 09:00–12:30（08:50 龍瑛宗文學館報到）'
          : '下午場 13:30–17:00（13:20 龍瑛宗文學館報到）'
        : '自由漫遊時段（於文學館領取紙本通行證即可出發）';

    const codeSuffix = String(Math.floor(1000 + Math.random() * 9000));
    const record: RegistrationRecord = {
      registrationCode:
        existing?.registrationCode ||
        `BP-${activeMode === 'full' ? 'FULL' : 'FREE'}-${codeSuffix}`,
      mode: activeMode,
      dateLabel,
      sessionSlot: activeMode === 'full' ? sessionSlot : 'flexible',
      sessionLabel,
      participants,
      name: name.trim(),
      phone: phone.trim(),
      email: email.trim(),
      interests,
      notes: notes.trim(),
      submittedAt: new Date().toLocaleString('zh-TW', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
      }),
    };

    onSelectMode(activeMode);
    onSubmitRegistration(record);
    setIsEditingReceipt(false);
  };

  const showReceipt = Boolean(existing) && !isEditingReceipt;

  return (
    <div className="animate-page-enter space-y-7">
      {/* 頂部主標題：從線上前導體驗自然銜接至實地走讀報名 */}
      <div className="text-center max-w-2xl mx-auto space-y-2.5">
        <p className="text-xs tracking-[0.26em] text-[#254436] font-serif-tc font-semibold">
          實境邀請函 · 從線上解謎走進真實北埔
        </p>
        <h2 className="font-serif-tc text-2xl sm:text-3xl font-bold text-[#352315] text-balance">
          選擇適合你的北埔走讀方式
        </h2>
        <p className="text-xs sm:text-sm text-[#593E2B] leading-relaxed">
          你已在線上跟隨龍瑛宗走過北埔六站、開箱客家雕花典藏木箱——現在，誠摯邀請你親自踏上北埔老街石板路，點選下方月曆完成報名，用雙腳與五感帶回真實的山城記憶與實體小禮。
        </p>
      </div>

      {/* 個人線上闖關回顧條 */}
      <div className="xuan-paper-warm border border-[#593E2B]/25 px-4 sm:px-6 py-3.5 flex flex-wrap items-center justify-between gap-3 text-xs sm:text-sm">
        <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 text-[#352315] font-serif-tc">
          <span className="font-bold text-[#9B3526] tracking-wider">
            你的線上前導足跡
          </span>
          <span className="tabular-nums">
            已體驗關卡 <strong>{state.completedStations.length} / 6</strong> 站
          </span>
          {matchedProfile && (
            <span>
              〈黃家〉分身：<strong>{matchedProfile.name}</strong>
            </span>
          )}
          <span>
            最終木箱大獎：
            <strong>
              {state.rewardUnlocked ? '已開箱典藏預覽' : '實地完整走讀達標可兌換'}
            </strong>
          </span>
        </div>
        <button
          type="button"
          onClick={() => {
            soundEngine.playPageTurn();
            onGoToArchive();
          }}
          className="inline-flex items-center gap-1 text-xs font-serif-tc font-bold text-[#254436] hover:text-[#9B3526] transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          回看我的典藏錄
        </button>
      </div>

      {/* 若已完成報名且非編輯模式，呈現「實地走讀電子報到憑證」 */}
      {showReceipt && existing ? (
        <section className="max-w-3xl mx-auto xuan-paper archive-frame p-6 sm:p-9 space-y-6 animate-page-enter">
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 border-b border-[#593E2B]/22 pb-5">
            <div className="space-y-1.5">
              <p className="text-xs tracking-[0.24em] text-[#254436] font-serif-tc font-bold">
                {existing.mode === 'full'
                  ? '品味北埔 · 完整走讀實地報名憑證'
                  : '品味北埔 · 自由闖關行前邀請函'}
              </p>
              <h3 className="font-serif-tc text-2xl sm:text-3xl font-bold text-[#352315]">
                {existing.mode === 'full'
                  ? '報名已受理，北埔山城靜候大駕'
                  : '行前邀請函已備妥，歡迎隨時漫遊北埔'}
              </h3>
              <p className="text-xs font-mono tracking-wider text-[#6B5744]">
                憑證編號：{existing.registrationCode} · 登記時間：{existing.submittedAt}
              </p>
            </div>
            <div
              aria-hidden="true"
              className="shrink-0 w-14 h-14 border-2 border-[#9B3526] text-[#9B3526] bg-[#FAF4E8] flex flex-col items-center justify-center font-serif-tc font-bold leading-tight select-none -rotate-3"
            >
              <span className="text-xs tracking-[0.18em]">北埔</span>
              <span className="text-xs tracking-[0.18em]">
                {existing.mode === 'full' ? '已報名' : '歡迎您'}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm bg-[#F6EFE1] border border-[#593E2B]/20 p-5">
            <div>
              <p className="text-[11px] font-serif-tc tracking-widest text-[#6B5744]">
                走讀方案
              </p>
              <p className="font-serif-tc font-bold text-[#352315] mt-0.5">
                {existing.mode === 'full'
                  ? '方案 A｜完整走讀（含限量客家木箱禮盒兌換資格）'
                  : '方案 B｜自由闖關（彈性漫遊各站領取紀念小物）'}
              </p>
            </div>
            <div>
              <p className="text-[11px] font-serif-tc tracking-widest text-[#6B5744]">
                活動日期與人數
              </p>
              <p className="font-serif-tc font-bold text-[#352315] mt-0.5 tabular-nums">
                {existing.dateLabel} · 共 {existing.participants} 位旅人
              </p>
            </div>
            <div className="sm:col-span-2">
              <p className="text-[11px] font-serif-tc tracking-widest text-[#6B5744]">
                集合時段與地點
              </p>
              <p className="font-serif-tc font-bold text-[#352315] mt-0.5">
                {existing.sessionLabel}
              </p>
              <p className="text-xs text-[#593E2B] mt-0.5">
                起點／紙本通行證領取處：龍瑛宗文學館（新竹縣北埔鄉長興街 10 號）
              </p>
            </div>
            <div>
              <p className="text-[11px] font-serif-tc tracking-widest text-[#6B5744]">
                報名人與聯絡方式
              </p>
              <p className="font-serif-tc font-bold text-[#352315] mt-0.5">
                {existing.name}
                {existing.phone ? ` · ${existing.phone}` : ''}
              </p>
              <p className="text-xs text-[#593E2B]">{existing.email}</p>
            </div>
            <div>
              <p className="text-[11px] font-serif-tc tracking-widest text-[#6B5744]">
                期待體驗亮點
              </p>
              <p className="text-xs text-[#352315] leading-relaxed mt-1">
                {existing.interests.length > 0
                  ? existing.interests.join('、')
                  : '北埔六大主題站點全體驗'}
              </p>
            </div>
            {existing.notes && (
              <div className="sm:col-span-2 pt-2 border-t border-[#593E2B]/15">
                <p className="text-[11px] font-serif-tc tracking-widest text-[#6B5744]">
                  飲食與行程備註
                </p>
                <p className="text-xs text-[#352315] mt-0.5">{existing.notes}</p>
              </div>
            )}
          </div>

          <div className="bg-[#FAF5E9] border border-[#254436]/25 p-4 text-xs sm:text-sm text-[#352315] leading-relaxed font-serif-tc">
            <strong className="text-[#254436]">現場體驗小叮嚀：</strong>
            活動當日請前往「龍瑛宗文學館」出示此憑證編號領取紙本《北埔文學通行證》。
            {existing.mode === 'full'
              ? '完成六站實境闖關並於規定時間返館，即可兌換你方才開箱的「北埔客家雕花典藏木箱」與六站小獎勵！'
              : '完成各站任務即可領取對應實體紀念小物，歡迎依自己的步調漫步北埔山城。'}
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => {
                soundEngine.playPageTurn();
                setIsEditingReceipt(true);
              }}
              className="tactile-interactive inline-flex items-center gap-1.5 px-5 py-2.5 border border-[#593E2B]/40 bg-[#FAF5E8] hover:bg-[#EFE6D4] text-[#352315] font-serif-tc font-bold text-sm cursor-pointer"
            >
              <Edit3 className="w-4 h-4" />
              修改報名資料
            </button>
            <button
              type="button"
              onClick={() => {
                soundEngine.playPageTurn();
                onGoToArchive();
              }}
              className="tactile-interactive inline-flex items-center gap-1.5 px-6 py-2.5 bg-[#254436] hover:bg-[#1B3328] text-[#FAF5E8] font-serif-tc font-bold text-sm tracking-wider cursor-pointer"
            >
              <BookOpen className="w-4 h-4" />
              回看北埔走讀典藏錄
            </button>
            <button
              type="button"
              onClick={onRestartGame}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-serif-tc text-[#593E2B] hover:text-[#9B3526] cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              重新開始體驗
            </button>
          </div>
        </section>
      ) : (
        <>
          {/* 步驟一：選擇走讀方案 */}
          <section aria-labelledby="step-choose-mode" className="space-y-3.5">
            <div className="flex items-baseline justify-between gap-2">
              <h3
                id="step-choose-mode"
                className="font-serif-tc text-base sm:text-lg font-bold text-[#352315] tracking-wider"
              >
                步驟一 · 選擇實地走讀方案
              </h3>
              <span className="text-xs font-serif-tc text-[#6B5744]">
                點選方案將自動切換下方報名表單
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 items-stretch">
              {modes.map((mode, idx) => {
                const isSelected = activeMode === mode.id;
                return (
                  <div
                    key={mode.id}
                    onClick={() => handleSelectMode(mode.id)}
                    role="button"
                    tabIndex={0}
                    aria-pressed={isSelected}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        handleSelectMode(mode.id);
                      }
                    }}
                    className={`tactile-interactive group xuan-paper p-5 sm:p-6 flex flex-col justify-between cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9B3526] ${
                      isSelected
                        ? 'border-2 border-[#9B3526] shadow-[0_12px_28px_-10px_rgba(155,53,38,0.28)] bg-[#FCF8EE]'
                        : 'border border-[#593E2B]/32 hover:border-[#9B3526]/70 hover:bg-[#FCF8EE]'
                    }`}
                  >
                    <div>
                      <div className="flex items-start justify-between gap-3 pb-3.5 border-b border-[#593E2B]/15">
                        <div>
                          <p className="text-xs text-[#254436] font-medium tracking-wider">
                            方案 {idx === 0 ? 'A' : 'B'} · {mode.kicker}
                          </p>
                          <h4 className="font-serif-tc text-xl sm:text-2xl font-bold text-[#352315] mt-1">
                            {mode.title}
                          </h4>
                        </div>
                        <span
                          className={`w-7 h-7 border flex items-center justify-center shrink-0 transition-colors ${
                            isSelected
                              ? 'bg-[#9B3526] border-[#9B3526] text-[#FAF5E8]'
                              : 'border-[#593E2B]/40 bg-[#FAF5E8] text-transparent group-hover:border-[#9B3526]/70'
                          }`}
                          aria-hidden="true"
                        >
                          <Check className="w-4 h-4" />
                        </span>
                      </div>

                      <p className="text-sm text-[#593E2B] leading-relaxed mt-3.5">
                        {mode.shortDesc}
                      </p>

                      <ul className="mt-3.5 space-y-2 text-xs sm:text-sm text-[#352315]">
                        {mode.highlights.map((line) => (
                          <li
                            key={line}
                            className="flex items-start gap-2 leading-snug"
                          >
                            <span className="font-serif-tc text-[#9B3526] font-bold shrink-0">
                              ・
                            </span>
                            <span>{line}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="mt-5 pt-3.5 border-t border-[#593E2B]/15 flex items-center justify-between gap-3">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          soundEngine.playPageTurn();
                          setInspectingRule(mode.id);
                        }}
                        className="tactile-interactive inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-serif-tc font-bold border border-[#593E2B]/45 bg-[#F4EAD5] hover:bg-[#E8DAC0] hover:border-[#352315] text-[#352315] cursor-pointer whitespace-nowrap"
                      >
                        <BookOpen className="w-3.5 h-3.5" />
                        了解詳細規則
                      </button>
                      <span
                        className={`inline-flex items-center gap-1 text-xs font-serif-tc font-bold transition-colors ${
                          isSelected
                            ? 'text-[#9B3526]'
                            : 'text-[#593E2B] group-hover:text-[#9B3526]'
                        }`}
                      >
                        {isSelected ? (
                          <>
                            <Check className="w-3.5 h-3.5" />
                            目前報名此方案
                          </>
                        ) : (
                          <>
                            切換至此方案
                            <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
                          </>
                        )}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* 步驟二：北埔實地走讀報名表單（含互動式月曆點選日期） */}
          <section
            aria-labelledby="step-registration-form"
            className="xuan-paper archive-frame p-5 sm:p-8 space-y-6"
          >
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 border-b border-[#593E2B]/22 pb-4">
              <div className="space-y-1">
                <p className="text-xs tracking-[0.22em] font-serif-tc font-bold text-[#9B3526]">
                  步驟二 ·{' '}
                  {activeMode === 'full'
                    ? '完整走讀實地報名表'
                    : '自由闖關行前邀請函登記'}
                </p>
                <h3
                  id="step-registration-form"
                  className="font-serif-tc text-xl sm:text-2xl font-bold text-[#352315]"
                >
                  {activeMode === 'full'
                    ? '預約你的北埔深度走讀場次'
                    : '領取你的北埔自由漫遊行前攻略'}
                </h3>
              </div>
              <p className="inline-flex items-center gap-1.5 text-xs text-[#254436] font-serif-tc font-semibold">
                <MapPin className="w-3.5 h-3.5 shrink-0" />
                集合與通行證領取：龍瑛宗文學館
              </p>
            </div>

            <form onSubmit={handleFormSubmit} noValidate className="space-y-6">
              {/* 互動式月曆日期挑選器 + 右側場次與人數設定 */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
                {/* 左側：直接點選月曆挑選活動梯次日期 */}
                <div className="lg:col-span-7 space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <label className="flex items-center gap-1.5 text-sm font-serif-tc font-bold text-[#352315]">
                      <Calendar className="w-4 h-4 text-[#9B3526]" />
                      {activeMode === 'full'
                        ? '選擇活動梯次日期（點擊月曆挑選）'
                        : '選擇預計造訪北埔日期（點擊月曆挑選）'}
                    </label>
                    <span className="text-[11px] font-serif-tc text-[#6B5744]">
                      {activeMode === 'full'
                        ? '僅開放週末假日（週六、週日）場次，平日不開放選擇'
                        : '僅開放週末假日（週六、週日）造訪，平日不開放選擇'}
                    </span>
                  </div>

                  <div className="bg-[#FAF6EC] border border-[#593E2B]/32 p-3.5 sm:p-4 space-y-3 shadow-[inset_0_1px_0_rgba(255,255,255,0.75)]">
                    {/* 月份切換列 */}
                    <div className="flex items-center justify-between border-b border-[#593E2B]/18 pb-2.5">
                      <button
                        type="button"
                        onClick={() => handleShiftMonth(-1)}
                        disabled={!canGoPrevMonth}
                        aria-label="上一個月"
                        className="inline-flex items-center gap-1 px-2.5 py-1 border border-[#593E2B]/30 bg-[#F3EAD8] hover:bg-[#E7DAC1] disabled:opacity-35 disabled:cursor-not-allowed text-[#352315] font-serif-tc text-xs font-bold cursor-pointer transition-colors"
                      >
                        <ChevronLeft className="w-3.5 h-3.5" />
                        上月
                      </button>

                      <span className="font-serif-tc text-base sm:text-lg font-bold text-[#352315] tracking-[0.16em] tabular-nums">
                        {viewYear} 年 {viewMonth + 1} 月
                      </span>

                      <button
                        type="button"
                        onClick={() => handleShiftMonth(1)}
                        disabled={!canGoNextMonth}
                        aria-label="下一個月"
                        className="inline-flex items-center gap-1 px-2.5 py-1 border border-[#593E2B]/30 bg-[#F3EAD8] hover:bg-[#E7DAC1] disabled:opacity-35 disabled:cursor-not-allowed text-[#352315] font-serif-tc text-xs font-bold cursor-pointer transition-colors"
                      >
                        下月
                        <ChevronRight className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    {/* 星期標題列 */}
                    <div className="grid grid-cols-7 gap-1 text-center">
                      {WEEKDAY_LABELS.map((w, idx) => (
                        <span
                          key={w}
                          className={`py-1 font-serif-tc text-xs font-bold ${
                            idx === 0 || idx === 6
                              ? 'text-[#9B3526]'
                              : 'text-[#594A3A]'
                          }`}
                        >
                          {w}
                        </span>
                      ))}
                    </div>

                    {/* 日期格陣 */}
                    <div className="grid grid-cols-7 gap-1">
                      {calendarCells.map((cell, idx) => {
                        if (!cell) {
                          return (
                            <div
                              key={`empty-${idx}`}
                              aria-hidden="true"
                              className="h-11 sm:h-12"
                            />
                          );
                        }
                        const isSelected = selectedDateIso === cell.iso;
                        const isToday = cell.iso === TODAY_ISO;
                        const isDisabled = cell.isPast || !cell.isWeekend;

                        return (
                          <button
                            key={cell.iso}
                            type="button"
                            disabled={isDisabled}
                            onClick={() => {
                              if (isDisabled) return;
                              soundEngine.playPageTurn();
                              setSelectedDateIso(cell.iso);
                              setErrors((prev) => ({ ...prev, date: '' }));
                            }}
                            aria-pressed={isSelected}
                            aria-label={`${cell.iso}${
                              cell.isPast
                                ? '（已過期）'
                                : !cell.isWeekend
                                  ? '（平日不開放）'
                                  : '（週末假日開放）'
                            }`}
                            className={`relative h-11 sm:h-12 flex flex-col items-center justify-center border transition-all font-serif-tc tabular-nums ${
                              isDisabled
                                ? 'border-transparent bg-[#F2ECE0]/55 text-[#A89C8B] opacity-40 cursor-not-allowed'
                                : isSelected
                                  ? activeMode === 'full'
                                    ? 'border-[#7E2317] bg-[#9B3526] text-[#FAF5E8] font-bold shadow-sm cursor-pointer'
                                    : 'border-[#1B3328] bg-[#254436] text-[#FAF5E8] font-bold shadow-sm cursor-pointer'
                                  : activeMode === 'full'
                                    ? 'border-[#C5A46D]/65 bg-[#F6EBD5] hover:border-[#9B3526] hover:bg-[#EFE0C2] text-[#352315] font-semibold cursor-pointer'
                                    : 'border-[#254436]/35 bg-[#EDF3EE] hover:border-[#254436] hover:bg-[#DFEBE2] text-[#1E362B] font-semibold cursor-pointer'
                            }`}
                          >
                            <span className="text-xs sm:text-sm leading-none">
                              {cell.day}
                            </span>
                            {!isDisabled && (
                              <span
                                className={`text-[9px] leading-none mt-1 ${
                                  isSelected
                                    ? activeMode === 'full'
                                      ? 'text-[#F8DFAA]'
                                      : 'text-[#CFE3D6]'
                                    : activeMode === 'full'
                                      ? 'text-[#9B3526]'
                                      : 'text-[#254436]'
                                }`}
                              >
                                {isToday
                                  ? '今日'
                                  : activeMode === 'full'
                                    ? '梯次'
                                    : '假日'}
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>

                    {/* 已選日期即時回饋條 */}
                    <div className="pt-2.5 border-t border-[#593E2B]/18 flex flex-wrap items-center justify-between gap-2 text-xs font-serif-tc">
                      <span className="text-[#352315]">
                        已選日期：
                        <strong className="text-[#9B3526] tabular-nums ml-0.5">
                          {selectedDateInfo.display}
                        </strong>
                      </span>
                      <span className="text-[#254436] font-semibold tabular-nums">
                        {activeMode === 'full'
                          ? `週末假日定時走讀梯次・尚餘 ${selectedDateSeats} 席`
                          : '週末假日自由闖關開放日・可彈性領證出發'}
                      </span>
                    </div>
                  </div>
                  {errors.date && (
                    <p role="alert" className="text-xs text-[#9B3526] font-medium">
                      {errors.date}
                    </p>
                  )}
                </div>

                {/* 右側：場次時段與報名人數 */}
                <div className="lg:col-span-5 space-y-5">
                  {activeMode === 'full' ? (
                    <div className="space-y-2.5">
                      <label className="flex items-center gap-1.5 text-sm font-serif-tc font-bold text-[#352315]">
                        <Clock className="w-4 h-4 text-[#9B3526]" />
                        選擇場次時段
                      </label>
                      <div className="space-y-2.5">
                        {[
                          {
                            id: 'morning' as const,
                            title: '上午場｜09:00–12:30',
                            sub: '08:50 龍瑛宗文學館報到集合',
                          },
                          {
                            id: 'afternoon' as const,
                            title: '下午場｜13:30–17:00',
                            sub: '13:20 龍瑛宗文學館報到集合',
                          },
                        ].map((slot) => {
                          const chosen = sessionSlot === slot.id;
                          return (
                            <button
                              key={slot.id}
                              type="button"
                              onClick={() => {
                                soundEngine.playPageTurn();
                                setSessionSlot(slot.id);
                              }}
                              aria-pressed={chosen}
                              className={`tactile-interactive w-full p-3.5 text-left border transition-colors cursor-pointer ${
                                chosen
                                  ? 'border-2 border-[#9B3526] bg-[#FCF7EC]'
                                  : 'border-[#593E2B]/30 bg-[#F9F4E8] hover:border-[#9B3526]/65'
                              }`}
                            >
                              <div className="flex items-center justify-between gap-2">
                                <p className="font-serif-tc font-bold text-sm text-[#352315]">
                                  {slot.title}
                                </p>
                                {chosen && (
                                  <Check className="w-4 h-4 text-[#9B3526] shrink-0" />
                                )}
                              </div>
                              <p className="text-xs text-[#6B5744] mt-1">
                                {slot.sub}
                              </p>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  ) : (
                    <div className="p-4 bg-[#F3EFE4] border border-[#254436]/28 space-y-1.5">
                      <p className="font-serif-tc text-sm font-bold text-[#254436]">
                        自由闖關・彈性漫遊時段
                      </p>
                      <p className="text-xs text-[#4F4336] leading-relaxed">
                        無須配合固定團體集合時間，於造訪當日至龍瑛宗文學館開館時段領取紙本《北埔文學通行證》，即可自在漫遊六站。
                      </p>
                    </div>
                  )}

                  <div className="space-y-2">
                    <label className="flex items-center gap-1.5 text-sm font-serif-tc font-bold text-[#352315]">
                      <Users className="w-4 h-4 text-[#9B3526]" />
                      {activeMode === 'full' ? '報名人數' : '預計同行人數'}
                    </label>
                    <div className="flex items-center justify-between border border-[#593E2B]/35 bg-[#FAF5E8] px-3.5 py-2.5">
                      <button
                        type="button"
                        onClick={() => {
                          soundEngine.playPageTurn();
                          setParticipants((p) => Math.max(1, p - 1));
                        }}
                        aria-label="減少人數"
                        className="w-8 h-8 border border-[#593E2B]/30 bg-[#F2E9D6] hover:bg-[#E5D7BE] text-[#352315] flex items-center justify-center cursor-pointer"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="font-serif-tc font-bold text-base text-[#352315] tabular-nums">
                        {participants} 位
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          soundEngine.playPageTurn();
                          setParticipants((p) => Math.min(6, p + 1));
                        }}
                        aria-label="增加人數"
                        className="w-8 h-8 border border-[#593E2B]/30 bg-[#F2E9D6] hover:bg-[#E5D7BE] text-[#352315] flex items-center justify-center cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <p className="text-[11px] text-[#6B5744]">
                      {activeMode === 'full'
                        ? '每場預計 16–25 人，單筆至多預約 6 位旅人'
                        : '歡迎獨旅、親子或好友結伴同遊'}
                    </p>
                  </div>
                </div>
              </div>

              {/* 聯絡資料 */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-3 border-t border-[#593E2B]/15">
                <div className="space-y-1.5">
                  <label
                    htmlFor="reg-name"
                    className="flex items-center gap-1.5 text-sm font-serif-tc font-bold text-[#352315]"
                  >
                    <User className="w-3.5 h-3.5 text-[#593E2B]" />
                    報名人姓名 <span className="text-[#9B3526]">*</span>
                  </label>
                  <input
                    id="reg-name"
                    type="text"
                    value={name}
                    onChange={(e) => {
                      setName(e.target.value);
                      setErrors((prev) => ({ ...prev, name: '' }));
                    }}
                    placeholder="請輸入真實姓名或稱呼"
                    className={`w-full px-3.5 py-2.5 bg-[#FAF5E8] border text-sm text-[#352315] placeholder:text-[#8E7F6D] focus:outline-none ${
                      errors.name
                        ? 'border-[#9B3526]'
                        : 'border-[#593E2B]/35 focus:border-[#9B3526]'
                    }`}
                  />
                  {errors.name && (
                    <p role="alert" className="text-xs text-[#9B3526] font-medium">
                      {errors.name}
                    </p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="reg-phone"
                    className="flex items-center gap-1.5 text-sm font-serif-tc font-bold text-[#352315]"
                  >
                    <Phone className="w-3.5 h-3.5 text-[#593E2B]" />
                    聯絡手機{' '}
                    {activeMode === 'full' ? (
                      <span className="text-[#9B3526]">*</span>
                    ) : (
                      <span className="text-xs font-normal text-[#6B5744]">
                        （選填）
                      </span>
                    )}
                  </label>
                  <input
                    id="reg-phone"
                    type="tel"
                    value={phone}
                    onChange={(e) => {
                      setPhone(e.target.value);
                      setErrors((prev) => ({ ...prev, phone: '' }));
                    }}
                    placeholder="0912-345-678"
                    className={`w-full px-3.5 py-2.5 bg-[#FAF5E8] border text-sm text-[#352315] placeholder:text-[#8E7F6D] focus:outline-none ${
                      errors.phone
                        ? 'border-[#9B3526]'
                        : 'border-[#593E2B]/35 focus:border-[#9B3526]'
                    }`}
                  />
                  {errors.phone && (
                    <p role="alert" className="text-xs text-[#9B3526] font-medium">
                      {errors.phone}
                    </p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="reg-email"
                    className="flex items-center gap-1.5 text-sm font-serif-tc font-bold text-[#352315]"
                  >
                    <Mail className="w-3.5 h-3.5 text-[#593E2B]" />
                    電子信箱 <span className="text-[#9B3526]">*</span>
                  </label>
                  <input
                    id="reg-email"
                    type="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      setErrors((prev) => ({ ...prev, email: '' }));
                    }}
                    placeholder="name@example.com"
                    className={`w-full px-3.5 py-2.5 bg-[#FAF5E8] border text-sm text-[#352315] placeholder:text-[#8E7F6D] focus:outline-none ${
                      errors.email
                        ? 'border-[#9B3526]'
                        : 'border-[#593E2B]/35 focus:border-[#9B3526]'
                    }`}
                  />
                  {errors.email && (
                    <p role="alert" className="text-xs text-[#9B3526] font-medium">
                      {errors.email}
                    </p>
                  )}
                </div>
              </div>

              {/* 期待體驗站點複選 */}
              <div className="space-y-2.5">
                <p className="text-sm font-serif-tc font-bold text-[#352315]">
                  最期待實地走訪的北埔站點（可複選）
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                  {INTEREST_OPTIONS.map((item) => {
                    const checked = interests.includes(item);
                    return (
                      <button
                        key={item}
                        type="button"
                        onClick={() => toggleInterest(item)}
                        aria-pressed={checked}
                        className={`flex items-center gap-2.5 px-3 py-2 text-left text-xs sm:text-sm font-serif-tc border transition-colors cursor-pointer ${
                          checked
                            ? 'border-[#254436] bg-[#EDF2EE] text-[#254436] font-bold'
                            : 'border-[#593E2B]/28 bg-[#FAF5E8] text-[#4F4336] hover:border-[#254436]/55'
                        }`}
                      >
                        <span
                          className={`w-4 h-4 border flex items-center justify-center shrink-0 ${
                            checked
                              ? 'bg-[#254436] border-[#254436] text-[#FAF5E8]'
                              : 'border-[#593E2B]/40 bg-white'
                          }`}
                          aria-hidden="true"
                        >
                          {checked && <Check className="w-3 h-3" />}
                        </span>
                        <span className="truncate">{item}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 備註 */}
              <div className="space-y-1.5">
                <label
                  htmlFor="reg-notes"
                  className="text-sm font-serif-tc font-bold text-[#352315] block"
                >
                  飲食偏好與同行備註{' '}
                  <span className="text-xs font-normal text-[#6B5744]">
                    （選填）
                  </span>
                </label>
                <textarea
                  id="reg-notes"
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="例如：素食、堅果／花生過敏提醒（擂茶與米食站點用）、親子同行或無障礙需求"
                  className="w-full px-3.5 py-2.5 bg-[#FAF5E8] border border-[#593E2B]/35 text-sm text-[#352315] placeholder:text-[#8E7F6D] focus:outline-none focus:border-[#9B3526] resize-none"
                />
              </div>

              {/* 行前須知勾選與送出按鈕 */}
              <div className="pt-4 border-t border-[#593E2B]/20 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                <div className="space-y-1">
                  <label className="flex items-start gap-2.5 text-xs sm:text-sm text-[#352315] leading-relaxed cursor-pointer">
                    <input
                      type="checkbox"
                      checked={agreedNotice}
                      onChange={(e) => {
                        setAgreedNotice(e.target.checked);
                        setErrors((prev) => ({ ...prev, agreedNotice: '' }));
                      }}
                      className="mt-1 w-4 h-4 accent-[#9B3526] shrink-0 cursor-pointer"
                    />
                    <span>
                      {activeMode === 'full'
                        ? '我已了解完整走讀需準時於「龍瑛宗文學館」集合並依預約時段參訪古蹟，集滿六枚套色印章準時返館即符合限量北埔客家雕花典藏木箱禮盒兌換資格。'
                        : '我已了解自由闖關免事先繳費，可於「龍瑛宗文學館」領取紙本通行證自由探索，各合作店家體驗費用依現場規定自理。'}
                    </span>
                  </label>
                  {errors.agreedNotice && (
                    <p
                      role="alert"
                      className="text-xs text-[#9B3526] font-medium pl-6"
                    >
                      {errors.agreedNotice}
                    </p>
                  )}
                </div>

                <button
                  type="submit"
                  className={`tactile-interactive inline-flex items-center justify-center gap-2 px-8 py-3.5 font-serif-tc font-bold text-sm sm:text-base tracking-[0.18em] text-[#FAF5E8] shadow-sm cursor-pointer whitespace-nowrap shrink-0 ${
                    activeMode === 'full'
                      ? 'bg-[#9B3526] hover:bg-[#7B261A]'
                      : 'bg-[#254436] hover:bg-[#1B3328]'
                  }`}
                >
                  <Send className="w-4 h-4" />
                  {activeMode === 'full'
                    ? '送出完整走讀報名表'
                    : '領取自由闖關行前邀請函'}
                </button>
              </div>
            </form>
          </section>
        </>
      )}

      {/* 規則詳細說明彈窗 */}
      {inspectingRule && (
        <div
          className="fixed inset-0 z-50 bg-[#1B120B]/70 backdrop-blur-[2px] flex items-center justify-center p-4"
          onClick={() => setInspectingRule(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="rule-modal-title"
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg xuan-paper archive-frame p-6 sm:p-8 space-y-4 animate-page-enter max-h-[88vh] overflow-y-auto"
          >
            <div className="flex items-start justify-between gap-3 pb-3 border-b border-[#593E2B]/20">
              <div>
                <p className="text-xs tracking-widest text-[#254436] font-medium">
                  詳細參與規則
                </p>
                <h3
                  id="rule-modal-title"
                  className="font-serif-tc text-2xl font-bold text-[#352315] mt-1"
                >
                  {PARTICIPATION_MODES[inspectingRule].title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setInspectingRule(null)}
                aria-label="關閉規則視窗"
                className="p-1.5 text-[#593E2B] hover:text-[#9B3526] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <ul className="space-y-2.5 text-sm text-[#352315]">
              {PARTICIPATION_MODES[inspectingRule].highlights.map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-2.5 leading-relaxed"
                >
                  <span className="font-serif-tc font-bold text-[#9B3526]">
                    ・
                  </span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>

            <div className="p-4 bg-[#F2E7D0] border border-[#593E2B]/20 text-xs sm:text-sm text-[#4B3624] leading-relaxed">
              {PARTICIPATION_MODES[inspectingRule].detailNotice}
            </div>

            <div className="pt-2 flex flex-wrap items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => {
                  onSelectMode(inspectingRule);
                  setInspectingRule(null);
                  soundEngine.playPageTurn();
                }}
                className="px-5 py-2.5 bg-[#9B3526] hover:bg-[#7B261A] text-[#FAF5E8] font-serif-tc font-bold text-sm tracking-wider cursor-pointer"
              >
                以此方案填寫報名表
              </button>
              <button
                type="button"
                onClick={() => setInspectingRule(null)}
                className="px-4 py-2.5 border border-[#593E2B]/35 bg-[#FAF5E8] text-[#352315] text-sm cursor-pointer"
              >
                關閉
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
