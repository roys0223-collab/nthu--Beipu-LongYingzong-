import React, { useEffect } from 'react';
import { Clock, Compass, MapPin, X } from 'lucide-react';
import { STATIONS } from '../data/gameContent';
import { soundEngine } from '../utils/sound';

interface ScheduleReminderModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ScheduleReminderModal: React.FC<ScheduleReminderModalProps> = ({
  isOpen,
  onClose,
}) => {
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        soundEngine.playPageTurn();
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const timelineStops = [
    {
      index: '起點',
      title: '龍瑛宗文學館（集合出發）',
      typeLabel: '固定時間',
      isFixed: true,
      desc: '場次報到集合、領取北埔文學通行證，展開〈黃家〉心靈叩問第一站。',
    },
    ...STATIONS.slice(1).map((st) => ({
      index: st.orderLabel,
      title: st.name,
      typeLabel:
        st.scheduleType === 'fixed-booking' ? '固定預約時段' : '彈性漫遊',
      isFixed: st.scheduleType === 'fixed-booking',
      desc: st.scheduleNote,
    })),
    {
      index: '終點',
      title: '返回龍瑛宗文學館（最終兌獎）',
      typeLabel: '規定時間內返回',
      isFixed: true,
      desc: '完整走讀參與者請務必於該場次規定結束時間內返回文學館核對六枚印章並兌換限量禮盒。',
    },
  ];

  const handleClose = () => {
    soundEngine.playPageTurn();
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#1B1612]/72 backdrop-blur-[2px] flex items-center justify-center p-3 sm:p-5"
      onClick={handleClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="schedule-reminder-modal-title"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-2xl max-h-[88vh] flex flex-col bg-[#F7F3EA] border border-[#593E2B]/40 shadow-2xl animate-page-enter overflow-hidden"
      >
        {/* 視窗抬頭 */}
        <div className="px-5 sm:px-6 py-4 bg-[#EFE9DA] border-b border-[#593E2B]/22 flex items-start justify-between gap-3 shrink-0">
          <div>
            <p className="text-[11px] tracking-[0.24em] text-[#254436] font-serif-tc font-semibold">
              行前備忘 · 時間與路線提醒
            </p>
            <h3
              id="schedule-reminder-modal-title"
              className="font-serif-tc text-lg sm:text-xl font-bold text-[#352315] mt-0.5"
            >
              掌握場次節奏，從容漫遊北埔山城
            </h3>
          </div>
          <button
            type="button"
            onClick={handleClose}
            aria-label="關閉時間與路線提醒視窗"
            className="p-1.5 text-[#593E2B] hover:text-[#9B3526] hover:bg-[#E4DAC6] transition-colors cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* 可捲動提醒主內容 */}
        <div className="p-5 sm:p-6 overflow-y-auto space-y-5">
          {/* 場次與起終點總覽 */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="p-3.5 bg-[#FAF6EC] border border-[#593E2B]/22 space-y-1">
              <div className="flex items-center gap-1.5 text-[#254436] text-xs font-medium">
                <Clock className="w-3.5 h-3.5" />
                <span>上午場次</span>
              </div>
              <p className="font-serif-tc text-lg font-bold text-[#352315] tabular-nums">
                09:00–12:30
              </p>
              <p className="text-[11px] text-[#66503C]">每場預計 16–25 人</p>
            </div>

            <div className="p-3.5 bg-[#FAF6EC] border border-[#593E2B]/22 space-y-1">
              <div className="flex items-center gap-1.5 text-[#254436] text-xs font-medium">
                <Clock className="w-3.5 h-3.5" />
                <span>下午場次</span>
              </div>
              <p className="font-serif-tc text-lg font-bold text-[#352315] tabular-nums">
                13:30–17:00
              </p>
              <p className="text-[11px] text-[#66503C]">每場預計 16–25 人</p>
            </div>

            <div className="p-3.5 bg-[#FAF6EC] border border-[#593E2B]/22 space-y-1">
              <div className="flex items-center gap-1.5 text-[#9B3526] text-xs font-medium">
                <MapPin className="w-3.5 h-3.5" />
                <span>集合與終點</span>
              </div>
              <p className="font-serif-tc text-base font-bold text-[#352315]">
                龍瑛宗文學館
              </p>
              <p className="text-[11px] text-[#66503C]">起點及最終兌獎地點</p>
            </div>
          </div>

          {/* 重要節奏提醒 */}
          <div className="p-4 bg-[#254436] text-[#F5ECD9] space-y-2">
            <div className="flex items-center gap-2 font-serif-tc font-bold text-xs sm:text-sm text-[#E9D1A5]">
              <Compass className="w-4 h-4 shrink-0" />
              <span>重要節奏提醒</span>
            </div>
            <ul className="space-y-1 text-xs sm:text-[13px] text-[#F4EBD8]/95 leading-relaxed">
              <li>
                ・慈天宮、擂茶、菜包、影像館等站點可依個人步調彈性探索，沒有強制每站固定停留幾分鐘。
              </li>
              <li>
                ・彈性漫遊不代表可以錯過固定預約時段——姜阿新洋樓、金廣福公館務必準時於預約時段前往。
              </li>
              <li>
                ・完整走讀參與者必須在規定時間內返回龍瑛宗文學館，方可完成兌獎確認。
              </li>
            </ul>
          </div>

          {/* 精簡路線時間軸 */}
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-serif-tc font-bold text-[#352315] text-sm">
                走讀路線節點
              </span>
              <div className="flex items-center gap-3 text-[11px]">
                <span className="font-serif-tc font-bold text-[#9B3526]">
                  ■ 固定時段
                </span>
                <span className="font-serif-tc font-bold text-[#254436]">
                  □ 彈性漫遊
                </span>
              </div>
            </div>

            <ol className="relative space-y-2.5 pl-4 before:content-[''] before:absolute before:left-[6px] before:top-2 before:bottom-2 before:w-px before:bg-[#593E2B]/28">
              {timelineStops.map((stop, idx) => (
                <li key={idx} className="relative pl-4">
                  <span
                    aria-hidden="true"
                    className={`absolute -left-[13px] top-1.5 w-2.5 h-2.5 rounded-full border ${
                      stop.isFixed
                        ? 'bg-[#9B3526] border-[#FAF5E8] ring-1 ring-[#9B3526]'
                        : 'bg-[#FAF5E8] border-[#254436]'
                    }`}
                  />
                  <div
                    className={`px-3.5 py-2.5 border ${
                      stop.isFixed
                        ? 'border-[#9B3526]/40 bg-[#9B3526]/6'
                        : 'border-[#593E2B]/18 bg-[#FAF6EC]'
                    }`}
                  >
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <div className="flex items-baseline gap-2">
                        <span className="text-[11px] font-serif-tc font-bold text-[#66503C]">
                          {stop.index}
                        </span>
                        <span className="font-serif-tc text-sm font-bold text-[#352315]">
                          {stop.title}
                        </span>
                      </div>
                      <span
                        className={`text-[11px] font-serif-tc font-bold ${
                          stop.isFixed ? 'text-[#9B3526]' : 'text-[#254436]'
                        }`}
                      >
                        {stop.typeLabel}
                      </span>
                    </div>
                    <p className="text-xs text-[#593E2B] mt-1 leading-relaxed">
                      {stop.desc}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>

        {/* 底部關閉操作 */}
        <div className="px-5 sm:px-6 py-3.5 bg-[#EFE9DA] border-t border-[#593E2B]/20 flex justify-end shrink-0">
          <button
            type="button"
            onClick={handleClose}
            className="px-6 py-2 bg-[#254436] hover:bg-[#1B3328] text-[#FAF5E8] font-serif-tc font-bold text-xs sm:text-sm tracking-widest transition-colors cursor-pointer whitespace-nowrap"
          >
            我知道了，繼續探索
          </button>
        </div>
      </div>
    </div>
  );
};
