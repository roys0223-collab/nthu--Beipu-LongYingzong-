import React, { useState } from 'react';
import { Compass } from 'lucide-react';
import { ASSETS } from '../data/assets';
import { InkImage } from '../components/InkImage';
import { soundEngine } from '../utils/sound';

interface Page1CoverProps {
  onOpenArchive: () => void;
}

export const Page1Cover: React.FC<Page1CoverProps> = ({ onOpenArchive }) => {
  const [opening, setOpening] = useState(false);

  const handleOpen = () => {
    if (opening) return;
    soundEngine.playDoorOpen();
    setOpening(true);
    window.setTimeout(() => {
      onOpenArchive();
    }, 780);
  };

  return (
    <div className="animate-page-enter">
      <div className="relative overflow-hidden archive-frame bg-[#263030] min-h-[560px] sm:min-h-[620px] flex items-center justify-center">
        {/* 背景：台灣懷舊淡彩水墨古老木門與透出暖光 */}
        <div
          className={`absolute inset-0 transition-transform duration-700 ease-out ${
            opening ? 'scale-110 opacity-30' : 'scale-100 opacity-100'
          }`}
        >
          <InkImage
            src={ASSETS.coverWoodenDoor}
            alt="北埔古老木門與透出暖光的台灣懷舊淡彩水墨畫"
            fallbackTitle="品味北埔：龍瑛宗的時光解密檔案"
            className="w-full h-full object-cover saturate-[0.88]"
          />
        </div>

        {/* 青磁微雨山嵐水彩漸層覆蓋，呼應繪本淡彩氛圍 */}
        <div
          aria-hidden="true"
          className={`absolute inset-0 transition-opacity duration-700 ${
            opening
              ? 'bg-[#F5F2E8]/88 opacity-100'
              : 'bg-gradient-to-b from-[#2E3C3C]/52 via-[#2A3432]/28 to-[#252D2B]/74 opacity-100'
          }`}
        />

        {/* 微雨輕斜細絲（極輕柔繪本氛圍） */}
        <svg
          aria-hidden="true"
          className="absolute inset-0 w-full h-full pointer-events-none opacity-45"
          viewBox="0 0 800 500"
          preserveAspectRatio="none"
        >
          {[90, 195, 310, 465, 590, 710].map((x, i) => (
            <line
              key={x}
              x1={x}
              y1={20 + (i % 3) * 60}
              x2={x - 16}
              y2={95 + (i % 3) * 60}
              stroke="#E6EFEA"
              strokeWidth="1"
              className="animate-gentle-rain"
              style={{ animationDelay: `${i * 0.45}s` }}
            />
          ))}
        </svg>

        {/* 開門動畫左右木扉剪影效果 */}
        <div
          aria-hidden="true"
          className={`absolute inset-y-0 left-0 w-1/2 bg-[#2B3332]/72 border-r border-[#D6CEBE]/40 transition-transform duration-700 ease-in-out pointer-events-none ${
            opening ? '-translate-x-full' : 'translate-x-0 opacity-0'
          }`}
        />
        <div
          aria-hidden="true"
          className={`absolute inset-y-0 right-0 w-1/2 bg-[#2B3332]/72 border-l border-[#D6CEBE]/40 transition-transform duration-700 ease-in-out pointer-events-none ${
            opening ? 'translate-x-full' : 'translate-x-0 opacity-0'
          }`}
        />

        {/* 封面主內容淡彩棉紙檔案卡 */}
        <div
          className={`relative z-10 max-w-2xl mx-4 sm:mx-6 my-10 bg-[#F7F3EA]/94 backdrop-blur-[2px] border border-[#5B6964]/45 p-7 sm:p-11 text-center shadow-[0_24px_60px_-15px_rgba(25,35,34,0.55)] transition-all duration-500 ${
            opening ? 'opacity-0 scale-95' : 'opacity-100 scale-100'
          }`}
        >
          <div className="border border-[#62706B]/28 p-5 sm:p-8 relative">
            <span
              aria-hidden="true"
              className="absolute top-1.5 left-1.5 w-3.5 h-3.5 border-t-2 border-l-2 border-[#A34232]/70"
            />
            <span
              aria-hidden="true"
              className="absolute top-1.5 right-1.5 w-3.5 h-3.5 border-t-2 border-r-2 border-[#A34232]/70"
            />
            <span
              aria-hidden="true"
              className="absolute bottom-1.5 left-1.5 w-3.5 h-3.5 border-b-2 border-l-2 border-[#A34232]/70"
            />
            <span
              aria-hidden="true"
              className="absolute bottom-1.5 right-1.5 w-3.5 h-3.5 border-b-2 border-r-2 border-[#A34232]/70"
            />

            <div className="inline-flex items-center justify-center w-12 h-12 rounded-full border border-[#5A6A64]/35 bg-[#E6ECE8] text-[#4A6352] mb-4">
              <Compass className="w-6 h-6" strokeWidth={1.6} />
            </div>

            <p className="text-xs sm:text-sm tracking-[0.26em] text-[#4A6352] font-serif-tc font-semibold">
              品味北埔 · 實境走讀活動前導手札
            </p>

            <h1 className="font-serif-tc text-3xl sm:text-4xl lg:text-[42px] font-black text-[#2C3332] leading-tight tracking-wide mt-3 text-balance">
              品味北埔：
              <br className="sm:hidden" />
              龍瑛宗的時光解密檔案
            </h1>

            <p className="font-serif-tc text-base sm:text-lg text-[#A34232] font-semibold tracking-[0.18em] mt-3">
              以文學為引，走進北埔舊夢。
            </p>

            <div className="w-20 h-px bg-[#6B7A74]/45 mx-auto my-5" />

            <p className="text-sm sm:text-base text-[#4A5350] leading-relaxed max-w-lg mx-auto">
              命運的羅盤已經轉動，北埔的六道時光線索正等待你來解開。
            </p>

            <div className="mt-7 flex flex-col items-center gap-3">
              <button
                type="button"
                onClick={handleOpen}
                className="px-9 py-3.5 bg-[#A34232] hover:bg-[#823023] text-[#FAF6EC] font-serif-tc font-bold text-base sm:text-lg tracking-[0.25em] shadow-[0_8px_20px_-6px_rgba(163,66,50,0.5)] transition-all duration-200 hover:-translate-y-0.5 active:translate-y-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2C3332] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F7F3EA]"
              >
                開啟檔案
              </button>
              <p className="text-xs text-[#5E6965]">
                預計體驗時間約 3–5 分鐘 · 集滿六色套印成畫
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
