import React from 'react';

/**
 * 「品味北埔：龍瑛宗的時光解密檔案」全站情境背景層
 * 結合北埔水墨山嵐、文學館黑瓦輪廓、飄散書頁、微霧北埔老街遠景，
 * 與典雅時光羅盤經緯弧線、古典箋紙邊線，讓所有章節與互動關卡沉浸於
 * 1930 年代台灣懷舊文學手札與時光探索氛圍中，同時保持中央閱讀區清晰柔和。
 */
export const GameBackdrop: React.FC = () => {
  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 -z-10 pointer-events-none overflow-hidden select-none bg-[#EAE5D8]"
    >
      {/* 底層：北埔山嵐水墨、文學館屋脊、飄散文稿與霧中老街手繪實景底圖 */}
      <img
        src="/assets/beipu_archive_backdrop.webp"
        alt=""
        className="w-full h-full object-cover object-center opacity-95 scale-[1.01]"
        loading="eager"
        decoding="async"
        draggable={false}
      />

      {/* 柔和宣紙中央呼吸光暈，確保中央內容卡片與文字高度清晰 */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 68% 72% at 50% 48%, rgba(247, 243, 234, 0.42) 0%, rgba(240, 236, 224, 0.14) 68%, rgba(74, 92, 84, 0.12) 100%)',
        }}
      />

      {/* 時光羅盤經緯弧線、六站星點與古籍手札烏絲欄飾線 */}
      <svg
        viewBox="0 0 1440 900"
        preserveAspectRatio="xMidYMid slice"
        className="absolute inset-0 w-full h-full"
      >
        <defs>
          <radialGradient id="timeGlowTop" cx="82%" cy="18%" r="28%">
            <stop offset="0%" stopColor="#D6A95F" stopOpacity="0.16" />
            <stop offset="100%" stopColor="#D6A95F" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="timeGlowBottom" cx="14%" cy="84%" r="30%">
            <stop offset="0%" stopColor="#4A6352" stopOpacity="0.14" />
            <stop offset="100%" stopColor="#4A6352" stopOpacity="0" />
          </radialGradient>
        </defs>

        <rect width="1440" height="900" fill="url(#timeGlowTop)" />
        <rect width="1440" height="900" fill="url(#timeGlowBottom)" />

        {/* 右上角：淡墨古銅時光羅盤弧圈與六道時光軌跡點 */}
        <g
          transform="translate(1285, 165)"
          fill="none"
          stroke="#5B4632"
          opacity="0.22"
        >
          <circle r="210" strokeWidth="0.9" strokeDasharray="3 6" />
          <circle r="172" strokeWidth="0.7" />
          <circle r="134" strokeWidth="0.6" strokeDasharray="1 5" />
          <circle r="86" strokeWidth="0.7" />
          {/* 羅盤四向細針線 */}
          <line x1="-224" y1="0" x2="224" y2="0" strokeWidth="0.6" />
          <line x1="0" y1="-224" x2="0" y2="224" strokeWidth="0.6" />
          <line x1="-145" y1="-145" x2="145" y2="145" strokeWidth="0.5" strokeDasharray="3 6" />
          <line x1="145" y1="-145" x2="-145" y2="145" strokeWidth="0.5" strokeDasharray="3 6" />
          {/* 六大站點微光印點 */}
          {[
            { cx: -172, cy: 0, fill: '#4A6352' },
            { cx: -121, cy: 121, fill: '#A34232' },
            { cx: 0, cy: 172, fill: '#6E7D54' },
            { cx: -86, cy: -149, fill: '#9A6B3F' },
            { cx: -149, cy: 86, fill: '#7C4B3B' },
            { cx: -45, cy: 166, fill: '#3B4D54' },
          ].map((pt, i) => (
            <circle
              key={i}
              cx={pt.cx}
              cy={pt.cy}
              r="3.2"
              fill={pt.fill}
              stroke="none"
              opacity="0.72"
            />
          ))}
        </g>

        {/* 左下角：呼應時光解密檔案的淡雅經緯弧與卷宗角標 */}
        <g
          transform="translate(120, 770)"
          fill="none"
          stroke="#4A6352"
          opacity="0.2"
        >
          <circle r="230" strokeWidth="0.85" strokeDasharray="2 7" />
          <circle r="178" strokeWidth="0.65" />
          <circle r="118" strokeWidth="0.6" strokeDasharray="4 6" />
          <line x1="-240" y1="0" x2="240" y2="0" strokeWidth="0.55" />
          <line x1="0" y1="-240" x2="0" y2="240" strokeWidth="0.55" />
        </g>

        {/* 寬螢幕左右外側：古典文學手稿直行烏絲欄極淡細線 */}
        <g stroke="#5A4B3C" strokeWidth="0.6" opacity="0.14">
          <line x1="42" y1="76" x2="42" y2="824" />
          <line x1="50" y1="76" x2="50" y2="824" strokeDasharray="2 6" />
          <line x1="1398" y1="76" x2="1398" y2="824" />
          <line x1="1390" y1="76" x2="1390" y2="824" strokeDasharray="2 6" />
        </g>

        {/* 極輕柔金色時光微塵點綴 */}
        <g fill="#C99645" opacity="0.34">
          <circle cx="176" cy="182" r="2.2" />
          <circle cx="242" cy="134" r="1.4" />
          <circle cx="1180" cy="240" r="2.1" />
          <circle cx="1294" cy="312" r="1.5" />
          <circle cx="1342" cy="548" r="2.0" />
          <circle cx="96" cy="524" r="1.7" />
        </g>
      </svg>
    </div>
  );
};
