import React from 'react';

/**
 * 北埔山城手繪懷舊水墨實景圖（清末至日治台灣水墨淡彩城鎮全景）
 * 直接呈現完整手繪北埔實際街廓與聚落風貌（含北埔國小、中正路、北埔街、廟前街、
 * 公園街、金廣福、天水堂、姜阿新宅、慈天宮、龍瑛宗故居、鄧南光影像紀念館與秀巒公園），
 * 並以極輕柔的台灣懷舊宣紙水墨暗角微調，與整體文學繪卷氛圍自然融合。
 */
export const BeipuHistoricalInkMap: React.FC = () => {
  return (
    <div className="relative w-full h-full select-none overflow-hidden bg-[#DFD5BC]">
      <img
        src="/assets/beipu_ink_town_scroll.webp"
        alt="北埔山城台灣懷舊水墨實景城鎮圖"
        className="w-full h-full object-cover block"
        loading="eager"
        decoding="async"
        draggable={false}
      />
      {/* 山巒薄霧與宣紙古畫微暈：保留城鎮街巷與屋瓦清晰度，同時強化台灣懷舊水墨意境 */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(ellipse at 50% 48%, rgba(246, 239, 224, 0) 58%, rgba(56, 43, 28, 0.24) 100%)',
        }}
      />
      <div
        className="absolute inset-x-0 top-0 h-[14%] pointer-events-none"
        style={{
          background:
            'linear-gradient(to bottom, rgba(236, 229, 212, 0.26) 0%, rgba(236, 229, 212, 0) 100%)',
        }}
      />
    </div>
  );
};
