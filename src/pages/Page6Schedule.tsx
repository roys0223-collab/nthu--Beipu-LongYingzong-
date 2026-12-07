import React from 'react';
import { ArrowRight, Clock, Compass, MapPin } from 'lucide-react';
import { STATIONS } from '../data/gameContent';
import { soundEngine } from '../utils/sound';

interface Page6ScheduleProps {
  onNextPage: () => void;
}

export const Page6Schedule: React.FC<Page6ScheduleProps> = ({ onNextPage }) => {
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
      typeLabel: st.scheduleType === 'fixed-booking' ? '固定預約時段' : '彈性漫遊',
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

  return (
    <div className="animate-page-enter space-y-6">
      <div className="text-center max-w-2xl mx-auto space-y-2">
        <p className="text-xs tracking-[0.24em] text-[#254436] font-serif-tc font-semibold">
          行前備忘 · 時間與路線提醒
        </p>
        <h2 className="font-serif-tc text-2xl sm:text-3xl font-bold text-[#352315] text-balance">
          掌握場次節奏，從容漫遊北埔山城
        </h2>
      </div>

      {/* 場次與規模總覽 */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="xuan-paper archive-frame p-5 space-y-1.5">
          <div className="flex items-center gap-2 text-[#254436] text-xs font-medium">
            <Clock className="w-4 h-4" />
            <span>上午場次</span>
          </div>
          <p className="font-serif-tc text-2xl font-bold text-[#352315] tabular-nums">
            09:00–12:30
          </p>
          <p className="text-xs text-[#66503C]">每場預計 16–25 人</p>
        </div>

        <div className="xuan-paper archive-frame p-5 space-y-1.5">
          <div className="flex items-center gap-2 text-[#254436] text-xs font-medium">
            <Clock className="w-4 h-4" />
            <span>下午場次</span>
          </div>
          <p className="font-serif-tc text-2xl font-bold text-[#352315] tabular-nums">
            13:30–17:00
          </p>
          <p className="text-xs text-[#66503C]">每場預計 16–25 人</p>
        </div>

        <div className="xuan-paper archive-frame p-5 space-y-1.5">
          <div className="flex items-center gap-2 text-[#9B3526] text-xs font-medium">
            <MapPin className="w-4 h-4" />
            <span>集合與終點</span>
          </div>
          <p className="font-serif-tc text-xl font-bold text-[#352315]">
            龍瑛宗文學館
          </p>
          <p className="text-xs text-[#66503C]">起點及最終兌獎地點皆在此處</p>
        </div>
      </div>

      {/* 復古路線時間軸 */}
      <div className="xuan-paper archive-frame p-6 sm:p-8 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#593E2B]/20">
          <div>
            <h3 className="font-serif-tc text-xl font-bold text-[#352315]">
              走讀路線時間軸
            </h3>
            <p className="text-xs text-[#66503C] mt-1">
              各站並非皆有固定停留分鐘數，而是採「固定預約節點 × 彈性漫遊站點」並行。
            </p>
          </div>
          <div className="flex items-center gap-4 text-xs">
            <span className="font-serif-tc font-bold text-[#9B3526]">
              ■ 固定集合／預約／返抵時段
            </span>
            <span className="font-serif-tc font-bold text-[#254436]">
              □ 彈性漫遊站點
            </span>
          </div>
        </div>

        {/* 垂直復古線軸 */}
        <ol className="relative space-y-5 pl-5 sm:pl-7 before:content-[''] before:absolute before:left-[9px] sm:before:left-[13px] before:top-2 before:bottom-2 before:w-px before:bg-[#593E2B]/30">
          {timelineStops.map((stop, idx) => (
            <li key={idx} className="relative pl-5 sm:pl-6">
              {/* 節點圓點標記 */}
              <span
                aria-hidden="true"
                className={`absolute -left-[16px] sm:-left-[19px] top-1.5 w-3.5 h-3.5 rounded-full border-2 ${
                  stop.isFixed
                    ? 'bg-[#9B3526] border-[#FAF5E8] ring-1 ring-[#9B3526]'
                    : 'bg-[#FAF5E8] border-[#254436]'
                }`}
              />

              <div
                className={`p-4 border transition-colors ${
                  stop.isFixed
                    ? 'border-[#9B3526]/45 bg-[#9B3526]/6'
                    : 'border-[#593E2B]/20 bg-[#FAF5E8]'
                }`}
              >
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <div className="flex items-baseline gap-2.5">
                    <span className="text-xs font-serif-tc font-bold text-[#66503C]">
                      {stop.index}
                    </span>
                    <h4 className="font-serif-tc text-base sm:text-lg font-bold text-[#352315]">
                      {stop.title}
                    </h4>
                  </div>
                  <span
                    className={`text-xs font-serif-tc font-bold ${
                      stop.isFixed ? 'text-[#9B3526]' : 'text-[#254436]'
                    }`}
                  >
                    {stop.typeLabel}
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-[#593E2B] mt-1.5 leading-relaxed">
                  {stop.desc}
                </p>
              </div>
            </li>
          ))}
        </ol>

        {/* 時間安排規則重點提醒 */}
        <div className="p-5 bg-[#254436] text-[#F5ECD9] space-y-2.5">
          <div className="flex items-center gap-2 font-serif-tc font-bold text-sm text-[#E9D1A5]">
            <Compass className="w-4 h-4" />
            <span>重要節奏提醒</span>
          </div>
          <ul className="space-y-1.5 text-xs sm:text-sm text-[#F4EBD8]/95 leading-relaxed">
            <li>・慈天宮、擂茶、菜包、影像館等站點可依個人步調彈性探索，沒有強制每站固定停留幾分鐘。</li>
            <li>・彈性漫遊不代表可以錯過固定預約時段——姜阿新洋樓、金廣福公館務必準時於預約時段前往。</li>
            <li>・完整走讀參與者必須在規定時間內返回龍瑛宗文學館，方可完成兌獎確認。</li>
          </ul>
        </div>

        <div className="flex justify-end">
          <button
            type="button"
            onClick={() => {
              soundEngine.playPageTurn();
              onNextPage();
            }}
            className="inline-flex items-center gap-2 px-7 py-3 bg-[#9B3526] hover:bg-[#7B261A] text-[#FAF5E8] font-serif-tc font-bold text-sm tracking-widest cursor-pointer transition-colors"
          >
            前往查看最終獎勵
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
