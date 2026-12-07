import React, { useId } from 'react';
import { ASSETS } from '../data/assets';
import { StationId } from '../data/gameContent';

export interface StampLayerMeta {
  stationId: StationId;
  plateName: string;
  inkName: string;
  inkColor: string;
  inkBgClass: string;
  artworkElement: string;
  /** 龍瑛宗〈植有木瓜樹的小鎮〉文本色詞出處 */
  literaryQuote: string;
  /** 正規化 RGB (0~1)，用於 SVG feColorMatrix 將黑線轉為純色印泥 */
  inkRgb: [number, number, number];
}

export const STAMP_LAYERS: StampLayerMeta[] = [
  {
    stationId: 1,
    plateName: '第一版・青磁色',
    inkName: '青磁色',
    inkColor: '#1F5B78',
    inkBgClass: 'bg-[#1F5B78]',
    artworkElement: '龍瑛宗文學館日式木屋、門前木瓜樹、龍瑛宗撐傘身影與祥雲',
    literaryQuote: '〈植有木瓜樹的小鎮〉：「森林上面是清澄的青磁色天空無涯無邊地綿亙著」',
    inkRgb: [0.122, 0.357, 0.471],
  },
  {
    stationId: 2,
    plateName: '第二版・茜色',
    inkName: '茜色',
    inkColor: '#C43B2E',
    inkBgClass: 'bg-[#C43B2E]',
    artworkElement: '北埔慈天宮單層斷檐燕尾廟宇與繞簷瑞雲',
    literaryQuote: '〈植有木瓜樹的小鎮〉：「被那時的夕陽微弱的茜色抹上光彩」',
    inkRgb: [0.769, 0.231, 0.18],
  },
  {
    stationId: 3,
    plateName: '第三版・木瓜葉綠',
    inkName: '木瓜葉綠',
    inkColor: '#1E7E57',
    inkBgClass: 'bg-[#1E7E57]',
    artworkElement: '北埔層巒茶山、百年老樟樹、陶瓷擂缽與清茶葉',
    literaryQuote: '〈植有木瓜樹的小鎮〉：「透過淡淡發黃的美麗木瓜樹綠葉」',
    inkRgb: [0.118, 0.494, 0.341],
  },
  {
    stationId: 4,
    plateName: '第四版・橙色',
    inkName: '橙色',
    inkColor: '#C67622',
    inkBgClass: 'bg-[#C67622]',
    artworkElement: '北埔蜿蜒石板老街、客家菜包竹蒸籠與中景雲煙',
    literaryQuote: '〈植有木瓜樹的小鎮〉：「三月末的斜陽把橙色的微光投射在野地上」',
    inkRgb: [0.776, 0.463, 0.133],
  },
  {
    stationId: 5,
    plateName: '第五版・紅褐色',
    inkName: '紅褐色',
    inkColor: '#7D4532',
    inkBgClass: 'bg-[#7D4532]',
    artworkElement: '姜阿新洋樓方柱門廊與雕花拱窗、金廣福公館客家合院',
    literaryQuote: '〈植有木瓜樹的小鎮〉：「混合著稻殼和泥土塗抹的牆壁穩重地顯出紅褐色」',
    inkRgb: [0.49, 0.271, 0.196],
  },
  {
    stationId: 6,
    plateName: '第六版・玫瑰色',
    inkName: '玫瑰色',
    inkColor: '#922D48',
    inkBgClass: 'bg-[#922D48]',
    artworkElement: '鄧南光雙眼復古相機、底片、老街燈籠與「品味北埔」紅章',
    literaryQuote: '〈植有木瓜樹的小鎮〉：「神色像燃燒的玫瑰色」',
    inkRgb: [0.573, 0.176, 0.282],
  },
];

/** 六站雕刻印版的單區裁切路徑（供套色全畫與各站單章印面共用） */
export const STAMP_CLIP_PATHS: Record<StationId, string[]> = {
  1: [
    'M 30 235 L 318 235 L 318 294 L 310 308 L 314 394 L 284 434 L 214 434 L 210 396 L 188 396 L 180 426 L 142 426 L 114 402 L 30 402 Z',
  ],
  2: [
    'M 30 30 L 430 30 L 430 162 L 352 178 L 354 244 L 318 244 L 285 234 L 30 236 Z',
  ],
  3: [
    'M 428 118 L 570 118 L 570 290 L 476 290 L 456 262 L 336 262 L 326 244 L 354 240 L 354 176 L 428 160 Z',
    'M 30 403 L 114 403 L 142 427 L 196 444 L 204 565 L 30 565 Z',
  ],
  4: [
    'M 188 396 L 210 396 L 214 434 L 284 434 L 308 386 L 312 396 L 410 396 L 406 456 L 330 458 L 328 568 L 198 568 L 198 446 L 178 426 Z',
  ],
  5: [
    'M 318 262 L 456 262 L 478 290 L 570 290 L 570 370 L 472 370 L 466 396 L 312 396 L 310 306 L 318 294 Z',
  ],
  6: [
    'M 466 370 L 570 370 L 570 568 L 328 568 L 330 458 L 406 456 L 410 396 L 466 396 Z',
  ],
};

/** 單站印章近景裁切視窗（讓每一關的獨立印章清晰展現該站雕刻印版） */
export const STAMP_ZOOM_VIEWBOXES: Record<StationId, string> = {
  1: '42 204 276 276',
  2: '120 34 248 248',
  3: '56 396 158 158',
  4: '186 418 156 156',
  5: '304 242 184 184',
  6: '328 364 224 224',
};

interface LayeredStampArtworkProps {
  stampedStations: StationId[];
  justStampedId?: StationId | null;
  highlightStationId?: StationId | null;
  compact?: boolean;
}

/** 繪製景點套色印章標誌性的「直式陰刻圓角小印牌」 */
const StampPlaque: React.FC<{
  x: number;
  y: number;
  text: string;
  color: string;
}> = ({ x, y, text, color }) => {
  const chars = Array.from(text);
  const step = 13.5;
  const h = chars.length * step + 12;
  return (
    <g transform={`translate(${x}, ${y})`}>
      {/* 細白護邊，確保印牌清晰俐落 */}
      <rect
        x="-11.5"
        y="-1.5"
        width="23"
        height={h + 3}
        rx="11.5"
        fill="#FBF7EE"
      />
      <rect
        x="-9.5"
        y="0"
        width="19"
        height={h}
        rx="9.5"
        fill={color}
      />
      {chars.map((ch, idx) => (
        <text
          key={idx}
          x="0"
          y={15.5 + idx * step}
          textAnchor="middle"
          fill="#FBF7EE"
          fontSize="11"
          fontFamily="Noto Serif TC, serif"
          fontWeight="700"
        >
          {ch}
        </text>
      ))}
    </g>
  );
};

/**
 * 六色套色印章畫作（真實觀光景點套色印章風格）
 * 空白紙張上依站點逐一蓋下六枚單色雕刻橡皮印章（取自龍瑛宗〈植有木瓜樹的小鎮〉文本色彩：青磁色、茜色、木瓜葉綠、橙色、紅褐色、玫瑰色），
 * 透過 SVG feColorMatrix 將精雕黑線轉為純淨印泥色彩並以 multiply 正片疊底疊印，
 * 每蓋下一章便浮現該站北埔地景與直式陰刻景點印牌，六章合印完成完整北埔套色印章畫。
 */
export const LayeredStampArtwork: React.FC<LayeredStampArtworkProps> = ({
  stampedStations,
  justStampedId = null,
  highlightStationId = null,
  compact = false,
}) => {
  const uid = useId().replace(/:/g, '');
  const has = (id: StationId) => stampedStations.includes(id);
  const allComplete = stampedStations.length >= 6;

  const layerOpacity = (id: StationId) => {
    if (
      highlightStationId !== null &&
      highlightStationId !== id &&
      has(highlightStationId)
    ) {
      return 0.2;
    }
    return 1;
  };

  const layerAnimClass = (id: StationId) =>
    justStampedId === id ? 'animate-stamp-plate' : '';

  const inkFilterId = (id: StationId) => `stamp-ink-${uid}-${id}`;
  const clipId = (id: StationId) => `stamp-clip-${uid}-${id}`;

  return (
    <div className="relative bg-[#F5F0E3] border-2 border-[#2C3332]/75 p-2 sm:p-2.5 shadow-[0_18px_38px_-18px_rgba(34,40,39,0.38)]">
      {/* 內層手工集章明信片畫紙 */}
      <div className="relative border border-[#5A6762]/25 bg-[#FBF7EE] overflow-hidden">
        {/* 四角套色印章對位細十字 ┼ */}
        {[
          'top-2 left-2',
          'top-2 right-2',
          'bottom-2 left-2',
          'bottom-2 right-2',
        ].map((pos, i) => (
          <span
            key={i}
            aria-hidden="true"
            className={`absolute ${pos} text-[10px] leading-none text-[#7E8983]/55 select-none pointer-events-none z-20 font-mono`}
          >
            ┼
          </span>
        ))}

        <div className={compact ? 'max-w-[380px] mx-auto' : 'max-w-[540px] mx-auto'}>
          <svg
            viewBox="0 0 600 600"
            className="w-full h-auto block select-none"
            role="img"
            aria-label={`北埔六色套色印章畫布，目前已完成 ${stampedStations.length} 色疊印`}
          >
            <defs>
              {/* 六色純色印泥濾鏡：將純白底轉為 100% 透明，雕刻黑線轉為各站專屬鮮明印泥色 */}
              {STAMP_LAYERS.map((layer) => {
                const [r, g, b] = layer.inkRgb;
                return (
                  <filter
                    key={layer.stationId}
                    id={inkFilterId(layer.stationId)}
                    colorInterpolationFilters="sRGB"
                  >
                    <feColorMatrix
                      type="matrix"
                      values={`
                        0 0 0 0 ${r}
                        0 0 0 0 ${g}
                        0 0 0 0 ${b}
                        -0.42 -0.82 -0.16 0 1.32
                      `}
                    />
                  </filter>
                );
              })}

              {/* 色版 2（慈天宮・茜色）：上方單層斷檐燕尾廟宇與左右瑞雲 */}
              <clipPath id={clipId(2)}>
                <path d="M 30 30 L 430 30 L 430 162 L 352 178 L 354 244 L 318 244 L 285 234 L 30 236 Z" />
              </clipPath>

              {/* 色版 3（三十九號北埔擂茶・木瓜葉綠）：右上茶山老樟樹 ＋ 左下陶瓷擂缽與茶葉 */}
              <clipPath id={clipId(3)}>
                <path d="M 428 118 L 570 118 L 570 290 L 476 290 L 456 262 L 336 262 L 326 244 L 354 240 L 354 176 L 428 160 Z" />
                <path d="M 30 403 L 114 403 L 142 427 L 196 444 L 204 565 L 30 565 Z" />
              </clipPath>

              {/* 色版 1（龍瑛宗文學館・青磁色）：左側文學館日式木屋、矮圍牆、木瓜樹、龍瑛宗與左雲 */}
              <clipPath id={clipId(1)}>
                <path d="M 30 235 L 318 235 L 318 294 L 310 308 L 314 394 L 284 434 L 214 434 L 210 396 L 188 396 L 180 426 L 142 426 L 114 402 L 30 402 Z" />
              </clipPath>

              {/* 色版 5（姜阿新洋樓、金廣福公館・紅褐色）：姜阿新洋樓方柱門廊、拱窗陽台與金廣福合院 */}
              <clipPath id={clipId(5)}>
                <path d="M 318 262 L 456 262 L 478 290 L 570 290 L 570 370 L 472 370 L 466 396 L 312 396 L 310 306 L 318 294 Z" />
              </clipPath>

              {/* 色版 4（鄒記菜包・橙色）：蜿蜒石板老街、竹蒸籠菜包與中段雲紋 */}
              <clipPath id={clipId(4)}>
                <path d="M 188 396 L 210 396 L 214 434 L 284 434 L 308 386 L 312 396 L 410 396 L 406 456 L 330 458 L 328 568 L 198 568 L 198 446 L 178 426 Z" />
              </clipPath>

              {/* 色版 6（鄧南光影像紀念館・玫瑰色）：雙眼復古相機、底片、燈籠與右雲 */}
              <clipPath id={clipId(6)}>
                <path d="M 466 370 L 570 370 L 570 568 L 328 568 L 330 458 L 406 456 L 410 396 L 466 396 Z" />
              </clipPath>
            </defs>

            {/* 溫潤純淨集章宣紙底色 */}
            <rect x="0" y="0" width="600" height="600" fill="#FBF7EE" />

            {/* 尚未落印時的極淡印章對位虛線稿提示 */}
            {stampedStations.length === 0 && (
              <g opacity="0.58">
                <rect
                  x="44"
                  y="44"
                  width="512"
                  height="512"
                  fill="none"
                  stroke="#8A9690"
                  strokeWidth="1"
                  strokeDasharray="5 5"
                  opacity="0.55"
                />
                <text
                  x="300"
                  y="286"
                  textAnchor="middle"
                  fill="#3C4744"
                  fontSize="21"
                  fontFamily="Noto Serif TC, serif"
                  fontWeight="700"
                  letterSpacing="6"
                >
                  空白六色套印畫紙
                </text>
                <text
                  x="300"
                  y="322"
                  textAnchor="middle"
                  fill="#66726D"
                  fontSize="13.5"
                  fontFamily="Noto Sans TC, sans-serif"
                  letterSpacing="1.5"
                >
                  逐站蓋下六枚單色雕刻印章，層層疊印北埔風景
                </text>
              </g>
            )}

            {/* ==============================================================
                色版 2（慈天宮）：茜色雕刻印章
               ============================================================== */}
            {has(2) && (
              <g
                className={layerAnimClass(2)}
                style={{
                  opacity: layerOpacity(2),
                  mixBlendMode: 'multiply',
                  transition: 'opacity 280ms ease',
                }}
              >
                <g clipPath={`url(#${clipId(2)})`}>
                  <image
                    href={ASSETS.beipuRubberStampMaster}
                    x="36"
                    y="36"
                    width="528"
                    height="528"
                    filter={`url(#${inkFilterId(2)})`}
                  />
                </g>
                <StampPlaque x={118} y={42} text="慈天宮" color="#C43B2E" />
              </g>
            )}

            {/* ==============================================================
                色版 3（三十九號北埔擂茶）：木瓜葉綠雕刻印章
               ============================================================== */}
            {has(3) && (
              <g
                className={layerAnimClass(3)}
                style={{
                  opacity: layerOpacity(3),
                  mixBlendMode: 'multiply',
                  transition: 'opacity 280ms ease',
                }}
              >
                <g clipPath={`url(#${clipId(3)})`}>
                  <image
                    href={ASSETS.beipuRubberStampMaster}
                    x="36"
                    y="36"
                    width="528"
                    height="528"
                    filter={`url(#${inkFilterId(3)})`}
                  />
                </g>
                <StampPlaque x={562} y={114} text="北埔擂茶" color="#1E7E57" />
              </g>
            )}

            {/* ==============================================================
                色版 4（鄒記菜包）：橙色雕刻印章
               ============================================================== */}
            {has(4) && (
              <g
                className={layerAnimClass(4)}
                style={{
                  opacity: layerOpacity(4),
                  mixBlendMode: 'multiply',
                  transition: 'opacity 280ms ease',
                }}
              >
                <g clipPath={`url(#${clipId(4)})`}>
                  <image
                    href={ASSETS.beipuRubberStampMaster}
                    x="36"
                    y="36"
                    width="528"
                    height="528"
                    filter={`url(#${inkFilterId(4)})`}
                  />
                </g>
                <StampPlaque x={212} y={480} text="鄒記菜包" color="#C67622" />
              </g>
            )}

            {/* ==============================================================
                色版 5（姜阿新洋樓、金廣福公館）：紅褐色雕刻印章
               ============================================================== */}
            {has(5) && (
              <g
                className={layerAnimClass(5)}
                style={{
                  opacity: layerOpacity(5),
                  mixBlendMode: 'multiply',
                  transition: 'opacity 280ms ease',
                }}
              >
                <g clipPath={`url(#${clipId(5)})`}>
                  <image
                    href={ASSETS.beipuRubberStampMaster}
                    x="36"
                    y="36"
                    width="528"
                    height="528"
                    filter={`url(#${inkFilterId(5)})`}
                  />
                </g>
                <StampPlaque x={562} y={272} text="姜阿新洋樓" color="#7D4532" />
              </g>
            )}

            {/* ==============================================================
                色版 1（龍瑛宗文學館）：青磁色雕刻印章
               ============================================================== */}
            {has(1) && (
              <g
                className={layerAnimClass(1)}
                style={{
                  opacity: layerOpacity(1),
                  mixBlendMode: 'multiply',
                  transition: 'opacity 280ms ease',
                }}
              >
                <g clipPath={`url(#${clipId(1)})`}>
                  <image
                    href={ASSETS.beipuRubberStampMaster}
                    x="36"
                    y="36"
                    width="528"
                    height="528"
                    filter={`url(#${inkFilterId(1)})`}
                  />
                </g>
                {/* 文學館門額牌匾刻字 */}
                <text
                  x="190"
                  y="293"
                  textAnchor="middle"
                  fill="#1F5B78"
                  fontSize="8.2"
                  fontFamily="Noto Serif TC, serif"
                  fontWeight="700"
                  letterSpacing="0.8"
                >
                  龍瑛宗文學館
                </text>
                <StampPlaque x={32} y={248} text="龍瑛宗文學館" color="#1F5B78" />
              </g>
            )}

            {/* ==============================================================
                色版 6（鄧南光影像紀念館）：玫瑰色雕刻印章與「品味北埔」篆印
               ============================================================== */}
            {has(6) && (
              <g
                className={layerAnimClass(6)}
                style={{
                  opacity: layerOpacity(6),
                  mixBlendMode: 'multiply',
                  transition: 'opacity 280ms ease',
                }}
              >
                <g clipPath={`url(#${clipId(6)})`}>
                  <image
                    href={ASSETS.beipuRubberStampMaster}
                    x="36"
                    y="36"
                    width="528"
                    height="528"
                    filter={`url(#${inkFilterId(6)})`}
                  />
                </g>
                <StampPlaque x={562} y={448} text="鄧南光影像館" color="#922D48" />

                {/* 左上角「品味北埔」四字篆刻小紅章 */}
                <g transform="translate(36, 42)">
                  <rect
                    x="0"
                    y="0"
                    width="34"
                    height="34"
                    rx="3"
                    fill="#922D48"
                  />
                  <rect
                    x="2.8"
                    y="2.8"
                    width="28.4"
                    height="28.4"
                    rx="1.5"
                    fill="none"
                    stroke="#FBF7EE"
                    strokeWidth="1.1"
                  />
                  <text
                    x="23"
                    y="15"
                    textAnchor="middle"
                    fill="#FBF7EE"
                    fontSize="11"
                    fontFamily="Noto Serif TC, serif"
                    fontWeight="900"
                  >
                    品
                  </text>
                  <text
                    x="23"
                    y="27"
                    textAnchor="middle"
                    fill="#FBF7EE"
                    fontSize="11"
                    fontFamily="Noto Serif TC, serif"
                    fontWeight="900"
                  >
                    味
                  </text>
                  <text
                    x="11"
                    y="15"
                    textAnchor="middle"
                    fill="#FBF7EE"
                    fontSize="11"
                    fontFamily="Noto Serif TC, serif"
                    fontWeight="900"
                  >
                    北
                  </text>
                  <text
                    x="11"
                    y="27"
                    textAnchor="middle"
                    fill="#FBF7EE"
                    fontSize="11"
                    fontFamily="Noto Serif TC, serif"
                    fontWeight="900"
                  >
                    埔
                  </text>
                </g>
              </g>
            )}
          </svg>
        </div>

        {/* 底部套色印章進度與六色色標列 */}
        {!compact && (
          <div className="px-4 py-2.5 bg-[#F2EDE0] border-t border-[#5A6762]/20 flex flex-wrap items-center justify-between gap-2 text-xs text-[#4C5753]">
            <span className="font-serif-tc font-semibold tracking-wide">
              {allComplete
                ? '六色套印合璧：《品味北埔・六大時光印記套色章》'
                : `套色印章集章紙（已疊印 ${stampedStations.length} / 6 色）`}
            </span>
            <div className="flex items-center gap-1.5" aria-label="六色套印色標">
              {STAMP_LAYERS.map((layer) => {
                const active = has(layer.stationId);
                return (
                  <span
                    key={layer.stationId}
                    title={`${layer.plateName}：${layer.artworkElement}`}
                    className={`w-3.5 h-3.5 rounded-full border transition-all ${
                      active
                        ? 'border-[#2C3332]/40 scale-100'
                        : 'border-[#5A6762]/35 bg-transparent opacity-40 scale-90'
                    }`}
                    style={active ? { backgroundColor: layer.inkColor } : undefined}
                  />
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
