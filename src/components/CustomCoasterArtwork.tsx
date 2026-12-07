import React from 'react';
import { ASSETS } from '../data/assets';
import { COASTER_PHRASES, COASTER_THEMES } from '../data/coasterPhrases';
import { CustomCoasterState } from '../types';

interface CustomCoasterArtworkProps {
  coasterState: CustomCoasterState;
  showTableBackdrop?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

export const CustomCoasterArtwork: React.FC<CustomCoasterArtworkProps> = ({
  coasterState,
  showTableBackdrop = true,
  size = 'lg',
}) => {
  const selectedPhrase =
    COASTER_PHRASES.find((p) => p.id === coasterState.phraseId) ||
    COASTER_PHRASES[0];
  const selectedTheme =
    COASTER_THEMES.find((t) => t.id === coasterState.themeId) ||
    COASTER_THEMES[0];

  const isLightGlaze =
    selectedTheme.id === 'celadon' || selectedTheme.id === 'paleYellow';

  const isCompact = size === 'sm';
  const isMedium = size === 'md';

  const coasterCircle = (
    <div
      className={`relative flex items-center justify-center z-20 ${
        showTableBackdrop
          ? 'w-[84%] h-[84%]'
          : isCompact
            ? 'w-[184px] h-[184px] sm:w-[208px] sm:h-[208px]'
            : isMedium
              ? 'w-[244px] h-[244px] sm:w-[272px] sm:h-[272px]'
              : 'w-[296px] h-[296px] sm:w-[328px] sm:h-[328px]'
      }`}
    >
      {/* 桌面遠距柔和落影 */}
      <div className="absolute inset-0 translate-x-2 translate-y-3 rounded-full bg-[#2A1A0E]/36 blur-[12px] pointer-events-none" />
      {/* 貼底軟木與素陶厚度立體暗邊 */}
      <div className="absolute inset-0 translate-y-[4px] rounded-full bg-[#5A4431] shadow-[0_4px_8px_rgba(34,20,10,0.45)] pointer-events-none" />

      {/* 窯燒素陶倒角厚邊 */}
      <div
        className="relative w-full h-full rounded-full p-[3.5px] transition-all duration-300"
        style={{
          background: isLightGlaze
            ? 'linear-gradient(135deg, #F6EFE2 0%, #D9C9AE 48%, #9A8469 100%)'
            : 'linear-gradient(135deg, #E3D3BA 0%, #A99074 52%, #5C4634 100%)',
        }}
      >
        {/* 杯墊釉面主體 */}
        <div
          className="relative w-full h-full rounded-full overflow-hidden flex items-center justify-center transition-all duration-300"
          style={{
            background: `radial-gradient(circle at 36% 30%, ${selectedTheme.bgCenterHex} 0%, ${selectedTheme.bgEdgeHex} 100%)`,
            boxShadow:
              'inset 0 2px 5px rgba(255,255,255,0.28), inset 0 -3px 7px rgba(24,16,10,0.28)',
          }}
        >
          {/* 吸水陶瓷微孔與窯變礦物細顆粒質感 */}
          <div
            aria-hidden="true"
            className="absolute inset-0 rounded-full pointer-events-none opacity-35"
            style={{
              backgroundImage:
                'radial-gradient(rgba(255,252,244,0.5) 0.7px, transparent 0), radial-gradient(rgba(40,30,22,0.16) 0.75px, transparent 0), radial-gradient(rgba(90,72,54,0.12) 0.55px, transparent 0)',
              backgroundSize: '15px 15px, 23px 23px, 11px 11px',
              backgroundPosition: '0 0, 8px 10px, 4px 3px',
            }}
          />

          {/* 手繪台灣懷舊水墨・北埔慈天宮燕尾、茶園山嵐、古厝花窗與茶枝環景紋樣 */}
          <img
            src={ASSETS.coasterBeipuInkRing}
            alt=""
            aria-hidden="true"
            referrerPolicy="no-referrer"
            draggable={false}
            className={`absolute inset-0 w-full h-full object-cover scale-[1.018] rounded-full pointer-events-none select-none transition-all duration-300 ${
              isLightGlaze
                ? 'mix-blend-multiply opacity-[0.82] contrast-[1.06]'
                : 'invert sepia-[0.42] saturate-[1.35] brightness-[1.06] mix-blend-screen opacity-[0.68]'
            }`}
          />

          {/* 柔和自然側窗微光 */}
          <div
            aria-hidden="true"
            className="absolute inset-0 rounded-full pointer-events-none"
            style={{
              background:
                'linear-gradient(138deg, rgba(255,252,245,0.2) 0%, rgba(255,252,245,0.03) 38%, rgba(28,18,10,0.04) 68%, rgba(20,12,6,0.18) 100%)',
            }}
          />

          {/* 極細水墨內護環 */}
          <div
            aria-hidden="true"
            className="absolute inset-[16.5%] rounded-full pointer-events-none opacity-38"
            style={{
              border: `0.75px dashed ${selectedTheme.borderColor}`,
            }}
          />

          {/* 中央純淨文青題字落款區 */}
          <div className="relative z-10 w-[64%] h-[62%] flex flex-col items-center justify-center text-center px-1">
            <p
              className={`${
                isCompact
                  ? 'text-[7px] tracking-[0.22em]'
                  : 'text-[9px] sm:text-[9.5px] tracking-[0.3em]'
              } font-serif-tc opacity-85 whitespace-nowrap`}
              style={{ color: selectedTheme.subTextColor }}
            >
              ◇ 老北埔 · 拾句 ◇
            </p>

            <div
              className={`relative max-w-full ${
                isCompact ? 'my-1.5 px-2 py-0.5' : 'my-2.5 sm:my-3 px-3 py-1'
              }`}
            >
              <span
                aria-hidden="true"
                className={`font-serif-tc leading-none absolute top-0 left-0 opacity-70 select-none ${
                  isCompact ? 'text-[10px]' : 'text-xs sm:text-sm'
                }`}
                style={{ color: selectedTheme.borderColor }}
              >
                「
              </span>
              <p
                className={`font-serif-tc font-bold leading-snug whitespace-nowrap transition-all duration-200 ${
                  isCompact
                    ? selectedPhrase.phrase.length >= 7
                      ? 'text-[11px] tracking-[0.06em] pl-[0.06em]'
                      : 'text-[13px] tracking-[0.14em] pl-[0.14em]'
                    : selectedPhrase.phrase.length >= 7
                      ? 'text-[14.5px] sm:text-[16.5px] tracking-[0.08em] pl-[0.08em]'
                      : 'text-[17.5px] sm:text-[20px] tracking-[0.18em] pl-[0.18em]'
                }`}
                style={{ color: selectedTheme.textColor }}
              >
                {selectedPhrase.phrase}
              </p>
              <span
                aria-hidden="true"
                className={`font-serif-tc leading-none absolute bottom-0 right-0 opacity-70 select-none ${
                  isCompact ? 'text-[10px]' : 'text-xs sm:text-sm'
                }`}
                style={{ color: selectedTheme.borderColor }}
              >
                」
              </span>
            </div>

            <div className="flex items-center justify-center gap-1.5 my-0.5">
              <span
                className={`${isCompact ? 'w-4' : 'w-6'} h-px opacity-50`}
                style={{ backgroundColor: selectedTheme.borderColor }}
              />
              <span
                className={`${
                  isCompact ? 'w-1 h-1' : 'w-1.5 h-1.5'
                } rotate-45 opacity-70`}
                style={{ backgroundColor: selectedTheme.borderColor }}
              />
              <span
                className={`${isCompact ? 'w-4' : 'w-6'} h-px opacity-50`}
                style={{ backgroundColor: selectedTheme.borderColor }}
              />
            </div>

            <p
              className={`font-serif-tc leading-relaxed whitespace-nowrap ${
                isCompact
                  ? 'text-[7.5px] tracking-[0.08em] mt-1'
                  : 'text-[9px] sm:text-[10px] tracking-[0.1em] mt-1.5'
              }`}
              style={{ color: selectedTheme.subTextColor }}
            >
              {selectedPhrase.workTitle}
            </p>
            <p
              className={`font-serif-tc opacity-85 ${
                isCompact
                  ? 'text-[7px] tracking-[0.16em]'
                  : 'text-[9px] tracking-[0.22em] mt-0.5'
              }`}
              style={{ color: selectedTheme.subTextColor }}
            >
              色韻・{selectedTheme.name}
            </p>

            <div
              className={`flex items-center justify-center gap-1.5 ${
                isCompact ? 'mt-1.5' : 'mt-2.5 sm:mt-3'
              }`}
            >
              <span
                className={`font-serif-tc font-semibold ${
                  isCompact
                    ? 'text-[8.5px] tracking-[0.14em]'
                    : 'text-[10.5px] sm:text-[11px] tracking-[0.2em]'
                }`}
                style={{ color: selectedTheme.textColor }}
              >
                {coasterState.customName.trim()
                  ? `${coasterState.customName.trim()} 藏茶記`
                  : '時光旅人 藏茶記'}
              </span>
              <span
                className={`relative inline-flex items-center justify-center font-serif-tc font-bold shrink-0 ${
                  isCompact
                    ? 'w-[15px] h-[15px] text-[7.5px]'
                    : 'w-[20px] h-[20px] text-[9.5px]'
                }`}
                style={{
                  backgroundColor: selectedTheme.accentColor,
                  color: selectedTheme.sealTextColor,
                }}
              >
                <span className="absolute inset-[1.5px] border border-current/45 pointer-events-none" />
                {coasterState.customName.trim()
                  ? coasterState.customName.trim().slice(0, 1)
                  : '埔'}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  if (!showTableBackdrop) {
    return coasterCircle;
  }

  return (
    <div
      className={`relative w-full aspect-square overflow-hidden border border-[#593E2B]/35 bg-[#EFE4CE] shadow-[0_18px_36px_-18px_rgba(48,32,18,0.36)] flex items-center justify-center ${
        isCompact
          ? 'max-w-[236px] p-4'
          : isMedium
            ? 'max-w-[312px] p-5'
            : 'max-w-[384px] sm:max-w-[408px] p-6 sm:p-7'
      }`}
    >
      <img
        src={ASSETS.coasterTableStageInk}
        alt="台灣懷舊水墨手繪木質茶桌與青瓷茶杯竹茶則背景"
        referrerPolicy="no-referrer"
        draggable={false}
        className="absolute inset-0 w-full h-full object-cover select-none pointer-events-none"
      />
      <div
        aria-hidden="true"
        className="absolute inset-2.5 border border-[#593E2B]/22 pointer-events-none z-10"
      />
      <div
        aria-hidden="true"
        className="absolute bottom-3 left-3.5 z-10 pointer-events-none select-none"
      >
        <span className="font-serif-tc text-[10px] tracking-[0.18em] text-[#4E3928] bg-[#FAF4E6]/88 border border-[#593E2B]/20 px-2 py-0.5">
          窯燒吸水陶墊・{selectedTheme.name}
        </span>
      </div>
      {coasterCircle}
    </div>
  );
};
