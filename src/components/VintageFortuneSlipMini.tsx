import React from 'react';

interface VintageFortuneSlipMiniProps {
  /** 籤號，如「第壹籤」 */
  slipNumber?: string;
  /** 籤詩標題或祝願短語，如「山嵐曉色」 */
  slipTitle?: string;
  /** 可選吉凶等級 */
  luckLevel?: string | null;
  /** 尺寸模式 */
  size?: 'sm' | 'md' | 'lg';
  /** 額外樣式 */
  className?: string;
}

/**
 * 北埔慈天宮・古早味雕版復古祈福籤微縮典藏卡
 * 全版面以單一 SVG 座標系排印朱絲欄雙線框、回紋角飾與直書木刻文字，
 * 避免瀏覽器最小字級限制造成文字溢出或遮擋，在各種尺寸下皆精準落在籤框之內。
 */
export const VintageFortuneSlipMini: React.FC<VintageFortuneSlipMiniProps> = ({
  slipNumber,
  slipTitle,
  luckLevel,
  size = 'md',
  className = '',
}) => {
  const isSmall = size === 'sm';
  const isLarge = size === 'lg';
  const rawMainText = (luckLevel || slipTitle || '平安祈願').trim();
  const mainChars = Array.from(rawMainText).slice(0, 6);
  const subCode = (slipNumber || '北埔吉籤').trim();
  const rightChars = ['祈', '福', '吉', '籤'];

  // 中央直書主文依字數動態計算 SVG 字級與字距，嚴格落在 y=33..102 框內
  const mainCount = Math.max(mainChars.length, 1);
  const mainFontSize =
    mainCount <= 3 ? 15 : mainCount === 4 ? 13.5 : Math.min(12, 60 / mainCount);
  const mainStep =
    mainCount <= 3 ? 18 : mainCount === 4 ? 15.5 : 62 / mainCount;
  const mainStartY = 67.5 - ((mainCount - 1) * mainStep) / 2;

  const sizeClass = isSmall
    ? 'w-[66px] h-[88px] shadow-[0_8px_18px_-6px_rgba(24,14,6,0.52)]'
    : isLarge
      ? 'w-[96px] h-[128px] sm:w-[108px] sm:h-[144px] shadow-[1px_1.5px_0_#D6BC88,0_7px_16px_rgba(14,10,6,0.48)]'
      : 'w-[74px] h-[98px] sm:w-[82px] sm:h-[108px] shadow-[0_8px_18px_-6px_rgba(24,14,6,0.52)]';

  return (
    <div
      className={`relative select-none overflow-hidden border border-[#8E2A1C]/85 ${sizeClass} ${className}`}
      style={{
        background:
          'linear-gradient(166deg, #FCF2D6 0%, #F1DBAA 54%, #E2C280 100%)',
      }}
    >
      {/* 古紙微舊暗角與纖維紋理 */}
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none"
        style={{
          boxShadow:
            'inset 0 0 11px rgba(108, 63, 20, 0.28), inset 0 1px 0 rgba(255, 250, 232, 0.72)',
          backgroundImage:
            'repeating-linear-gradient(90deg, rgba(138,88,36,0.045) 0 1px, transparent 1px 5px), radial-gradient(rgba(122,58,22,0.08) 0.6px, transparent 0)',
          backgroundSize: '100% 100%, 9px 9px',
        }}
      />

      {/* 雕版朱絲欄框 + 等比向量排印文字（完全不受瀏覽器最小字級影響，絕不超出籤身） */}
      <svg
        viewBox="0 0 100 132"
        role="img"
        aria-label={`北埔慈天宮祈福籤：${rawMainText}（${subCode}）`}
        className="relative z-10 w-full h-full block"
      >
        {/* 頂部復古穿孔微飾 */}
        <circle
          cx="50"
          cy="6.2"
          r="2.1"
          fill="#7A2014"
          fillOpacity="0.75"
          stroke="#D7AE62"
          strokeWidth="0.9"
        />

        {/* 外細金線 */}
        <rect
          x="3.5"
          y="4.5"
          width="93"
          height="123"
          fill="none"
          stroke="#B98B3E"
          strokeWidth="0.9"
          opacity="0.82"
        />
        {/* 內雕版朱紅雙框 */}
        <rect
          x="6.5"
          y="7.5"
          width="87"
          height="117"
          fill="none"
          stroke="#962B1D"
          strokeWidth="1.2"
        />
        <rect
          x="9.5"
          y="10.5"
          width="81"
          height="111"
          fill="none"
          stroke="#962B1D"
          strokeWidth="0.55"
          opacity="0.6"
        />

        {/* 四角傳統古早味回字角花 */}
        <path
          d="M 9.5 18 H 17 V 10.5 M 90.5 18 H 83 V 10.5 M 9.5 114 H 17 V 121.5 M 90.5 114 H 83 V 121.5"
          fill="none"
          stroke="#962B1D"
          strokeWidth="1.15"
        />

        {/* 上下宮廟匾額橫隔線 */}
        <line
          x1="12"
          y1="28"
          x2="88"
          y2="28"
          stroke="#962B1D"
          strokeWidth="0.85"
          opacity="0.72"
        />
        <line
          x1="12"
          y1="107"
          x2="88"
          y2="107"
          stroke="#962B1D"
          strokeWidth="0.8"
          opacity="0.65"
        />

        {/* 內文左右淡朱絲欄直格 */}
        <line
          x1="28"
          y1="31"
          x2="28"
          y2="104"
          stroke="#962B1D"
          strokeWidth="0.45"
          strokeDasharray="2 1.8"
          opacity="0.4"
        />
        <line
          x1="72"
          y1="31"
          x2="72"
          y2="104"
          stroke="#962B1D"
          strokeWidth="0.45"
          strokeDasharray="2 1.8"
          opacity="0.4"
        />

        {/* 頂匾：北埔慈天宮 */}
        <text
          x="50"
          y="20.4"
          textAnchor="middle"
          dominantBaseline="central"
          fill="#8E2517"
          fontSize="8.4"
          fontWeight="700"
          letterSpacing="1.4"
          className="font-serif-tc"
        >
          北埔慈天宮
        </text>

        {/* 左側下角：古早味小硃砂印 */}
        <rect
          x="12.5"
          y="87.5"
          width="12.5"
          height="12.5"
          fill="#962B1D"
          stroke="#7A1D12"
          strokeWidth="0.5"
        />
        <text
          x="18.75"
          y="94.1"
          textAnchor="middle"
          dominantBaseline="central"
          fill="#FCF0D2"
          fontSize="8.2"
          fontWeight="700"
          className="font-serif-tc"
        >
          福
        </text>

        {/* 中央：雕版直書主字（逐字精準定位，永不超出上下朱欄） */}
        {mainChars.map((ch, idx) => (
          <text
            key={`${ch}-${idx}`}
            x="50"
            y={mainStartY + idx * mainStep}
            textAnchor="middle"
            dominantBaseline="central"
            fill="#6E1A10"
            fontSize={mainFontSize}
            fontWeight="900"
            className="font-serif-tc"
          >
            {ch}
          </text>
        ))}

        {/* 右側：極細古體直書標記 */}
        {rightChars.map((ch, idx) => (
          <text
            key={`r-${ch}-${idx}`}
            x="81"
            y={51 + idx * 11}
            textAnchor="middle"
            dominantBaseline="central"
            fill="#7A4A1F"
            fillOpacity="0.88"
            fontSize="7"
            fontWeight="600"
            className="font-serif-tc"
          >
            {ch}
          </text>
        ))}

        {/* 底部籤號銘文 */}
        <text
          x="50"
          y="114.6"
          textAnchor="middle"
          dominantBaseline="central"
          fill="#6A3D17"
          fontSize="7.8"
          fontWeight="700"
          letterSpacing="1.4"
          className="font-serif-tc"
        >
          {subCode}
        </text>
      </svg>
    </div>
  );
};
