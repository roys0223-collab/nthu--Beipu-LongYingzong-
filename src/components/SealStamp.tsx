import React, { useId } from 'react';
import { ASSETS } from '../data/assets';
import { StationId } from '../data/gameContent';
import {
  STAMP_CLIP_PATHS,
  STAMP_LAYERS,
  STAMP_ZOOM_VIEWBOXES,
} from './LayeredStampArtwork';

interface SealStampProps {
  /** 對應六大關卡套色印章的站別（1~6），指定時直接呈現該站雕刻套印版面 */
  stationId?: StationId;
  char: string;
  label: string;
  sublabel?: string;
  unlocked: boolean;
  justStamped?: boolean;
  size?: 'sm' | 'md' | 'lg';
  onClick?: () => void;
}

/**
 * 單站套色雕刻印章元件
 * 以各關專屬印泥色彩與雕刻線稿呈現真實套色印版，未解鎖時為淡雅待蓋對位紙樣，
 * 解鎖蓋印後以正片疊底落印該站專屬色版。
 */
export const SealStamp: React.FC<SealStampProps> = ({
  stationId,
  char,
  label,
  sublabel,
  unlocked,
  justStamped = false,
  size = 'md',
  onClick,
}) => {
  const uid = useId().replace(/:/g, '');
  const layer = stationId
    ? STAMP_LAYERS.find((l) => l.stationId === stationId)
    : undefined;

  const dim =
    size === 'sm'
      ? 'w-[74px] h-[74px]'
      : size === 'lg'
        ? 'w-28 h-28'
        : 'w-24 h-24';

  const Wrapper = onClick ? 'button' : 'div';
  const inkColor = layer ? layer.inkColor : '#A34232';
  const [r, g, b] = layer ? layer.inkRgb : [0.639, 0.259, 0.196];
  const filterId = `seal-ink-${uid}`;
  const clipId = `seal-clip-${uid}`;

  return (
    <Wrapper
      type={onClick ? 'button' : undefined}
      onClick={onClick}
      className={`group flex flex-col items-center text-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A34232] rounded-sm transition-transform duration-200 ${
        onClick ? 'cursor-pointer hover:-translate-y-0.5' : ''
      }`}
    >
      <div
        className={`relative flex items-center justify-center rounded-[2px] transition-all duration-300 overflow-hidden bg-[#FBF7EE] ${dim} ${
          unlocked
            ? justStamped
              ? 'animate-stamp-plate'
              : ''
            : 'border border-dashed border-[#66706C]/45 bg-[#F2ECE0]/70'
        }`}
        style={
          unlocked
            ? {
                border: `1.5px solid ${inkColor}`,
                boxShadow: `0 6px 16px -8px ${inkColor}66`,
              }
            : undefined
        }
      >
        {/* 四角極細套色對位標記 ┼ */}
        <span
          aria-hidden="true"
          className="absolute top-0.5 left-0.5 text-[7px] leading-none opacity-45 font-mono pointer-events-none select-none z-10"
          style={{ color: unlocked ? inkColor : '#66706C' }}
        >
          ┼
        </span>
        <span
          aria-hidden="true"
          className="absolute bottom-0.5 right-0.5 text-[7px] leading-none opacity-45 font-mono pointer-events-none select-none z-10"
          style={{ color: unlocked ? inkColor : '#66706C' }}
        >
          ┼
        </span>

        {stationId && layer ? (
          <svg
            viewBox={STAMP_ZOOM_VIEWBOXES[stationId]}
            className={`w-full h-full block select-none transition-all duration-300 ${
              unlocked ? 'opacity-100' : 'opacity-28 grayscale'
            }`}
            aria-label={`${label}（${layer.plateName}）`}
          >
            <defs>
              <filter id={filterId} colorInterpolationFilters="sRGB">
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
              <clipPath id={clipId}>
                {STAMP_CLIP_PATHS[stationId].map((d, idx) => (
                  <path key={idx} d={d} />
                ))}
              </clipPath>
            </defs>
            <g clipPath={`url(#${clipId})`} style={{ mixBlendMode: 'multiply' }}>
              <image
                href={ASSETS.beipuRubberStampMaster}
                x="36"
                y="36"
                width="528"
                height="528"
                filter={`url(#${filterId})`}
              />
            </g>
          </svg>
        ) : (
          <span
            className="font-serif-tc font-black text-2xl tracking-widest select-none relative z-10"
            style={{ color: unlocked ? inkColor : '#7A827E' }}
          >
            {char}
          </span>
        )}

        {/* 已套印小色標角印 */}
        {unlocked && (
          <span
            aria-hidden="true"
            className="absolute bottom-0 right-0 px-1 py-0.5 text-[8.5px] font-serif-tc font-bold leading-none text-[#FBF7EE] z-10"
            style={{ backgroundColor: inkColor }}
          >
            套印
          </span>
        )}
      </div>

      <span
        className="mt-1.5 font-serif-tc text-[11px] sm:text-xs font-bold tracking-wide leading-tight"
        style={{ color: unlocked ? inkColor : '#5B6662' }}
      >
        {label}
      </span>
      {sublabel !== undefined ? (
        sublabel ? (
          <span className="text-[10px] text-[#66706C] mt-0.5 leading-tight">
            {sublabel}
          </span>
        ) : null
      ) : (
        layer && (
          <span className="text-[10px] text-[#66706C] mt-0.5 leading-tight">
            {unlocked ? layer.inkName : '尚未套印'}
          </span>
        )
      )}
    </Wrapper>
  );
};
