import React, { useId, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { ASSETS } from '../data/assets';
import { STATIONS, StationId } from '../data/gameContent';
import { STAMP_CLIP_PATHS, STAMP_LAYERS } from '../components/LayeredStampArtwork';
import { InkImage } from '../components/InkImage';
import { soundEngine } from '../utils/sound';

interface Page2StoryProps {
  completedStations: StationId[];
  onAcceptMission: () => void;
}

export const Page2Story: React.FC<Page2StoryProps> = ({
  completedStations,
  onAcceptMission,
}) => {
  const uid = useId().replace(/:/g, '');
  const [activeStationId, setActiveStationId] = useState<StationId | null>(null);

  const activeStation = activeStationId
    ? STATIONS.find((st) => st.id === activeStationId) ?? null
    : null;
  const activeLayer = activeStationId
    ? STAMP_LAYERS.find((l) => l.stationId === activeStationId) ?? null
    : null;

  const baseFilterId = `uncolored-plate-base-${uid}`;
  const focusFilterId = `uncolored-plate-focus-${uid}`;
  const clipId = (id: StationId) => `uncolored-plate-clip-${uid}-${id}`;

  return (
    <div className="animate-page-enter space-y-6">
      <div className="xuan-paper archive-frame p-6 sm:p-9 space-y-7">
        {/* 頂部：龍瑛宗、文學館與北埔山城時光探索淡彩水墨主視覺 */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-center">
          <div className="lg:col-span-7">
            <div className="p-2.5 bg-[#EFECE2] border border-[#5E6C67]/35 shadow-sm">
              <div className="relative aspect-[16/9] overflow-hidden bg-[#D7DFDD]">
                <InkImage
                  src={ASSETS.storyTimeExplorationHero}
                  alt="台灣懷舊淡彩水墨插畫：龍瑛宗手持手稿與發光懷錶羅盤佇立於龍瑛宗文學館前，通往北埔老街、慈天宮與山巒薄霧的時光探索小徑"
                  fallbackTitle="以文學為引，走進北埔舊夢"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#242D2C]/65 to-transparent pointer-events-none" />
                <p className="absolute bottom-2.5 left-3.5 text-xs font-serif-tc tracking-widest text-[#F7F3EA]">
                  時光探索 · 隨龍瑛宗自文學館踏入北埔山城
                </p>
              </div>
            </div>
          </div>

          {/* 右側：任務背景敘事 */}
          <div className="lg:col-span-5 space-y-4">
            <p className="text-xs tracking-[0.24em] text-[#4A6352] font-serif-tc font-semibold">
              檔案卷宗 · 任務背景
            </p>
            <h2 className="font-serif-tc text-2xl sm:text-3xl font-bold text-[#2C3332] leading-snug text-balance">
              成為時光探索者，尋找北埔的六道印記
            </h2>

            <div className="w-16 h-px bg-[#A34232]/55" />

            <p className="font-serif-tc text-base text-[#2C3332] leading-[1.95]">
              這一次，你將跟隨龍瑛宗的文學足跡，走進北埔。從文學、信仰、飲食、歷史建築到影像，尋找散落在地方角落的時光線索。
            </p>

            <p className="text-sm text-[#555F5B] leading-relaxed">
              每完成一站探索，就能在「北埔文學通行證」疊印一層專屬色版——當六枚套色印章全數落下，一幅描繪龍瑛宗與北埔山城的淡彩畫作便會在你眼前完整顯影。
            </p>
          </div>
        </div>

        {/* 下方：未上色的六色套印底版 */}
        <div className="pt-6 border-t border-[#5A6762]/20">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-5">
            <span className="font-serif-tc font-bold text-sm text-[#2C3332] tracking-wider">
              北埔六色套印版・未上色雕刻印版
            </span>
            <span className="text-xs text-[#58605C] tabular-nums">
              已解鎖色版 {completedStations.length} / 6
            </span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            {/* 左側：未上色單色套印版畫布 */}
            <div className="lg:col-span-6">
              <div className="max-w-[390px] mx-auto bg-[#F5F0E3] border-2 border-[#2C3332]/65 p-2 shadow-[0_14px_30px_-18px_rgba(34,40,39,0.34)]">
                <div className="relative border border-[#5A6762]/25 bg-[#FBF7EE] overflow-hidden">
                  {/* 四角套印對位十字 ┼ */}
                  {[
                    'top-2 left-2',
                    'top-2 right-2',
                    'bottom-2 left-2',
                    'bottom-2 right-2',
                  ].map((pos, i) => (
                    <span
                      key={i}
                      aria-hidden="true"
                      className={`absolute ${pos} text-[10px] leading-none text-[#7E8983]/60 select-none pointer-events-none z-20 font-mono`}
                    >
                      ┼
                    </span>
                  ))}

                  <svg
                    viewBox="0 0 600 600"
                    className="w-full h-auto block select-none"
                    role="img"
                    aria-label="北埔六色套色印章未上色雕刻印版線稿"
                  >
                    <defs>
                      {/* 未上色淡墨線稿濾鏡：純白底轉透明，雕刻黑線轉溫潤淡墨灰 */}
                      <filter id={baseFilterId} colorInterpolationFilters="sRGB">
                        <feColorMatrix
                          type="matrix"
                          values="
                            0 0 0 0 0.31
                            0 0 0 0 0.34
                            0 0 0 0 0.33
                            -0.42 -0.82 -0.16 0 1.32
                          "
                        />
                      </filter>

                      {/* 焦點區深炭墨線稿濾鏡（維持未上色單色雕版質感） */}
                      <filter id={focusFilterId} colorInterpolationFilters="sRGB">
                        <feColorMatrix
                          type="matrix"
                          values="
                            0 0 0 0 0.14
                            0 0 0 0 0.17
                            0 0 0 0 0.16
                            -0.42 -0.82 -0.16 0 1.32
                          "
                        />
                      </filter>

                      {STATIONS.map((st) => (
                        <clipPath key={st.id} id={clipId(st.id)}>
                          {STAMP_CLIP_PATHS[st.id].map((d, idx) => (
                            <path key={idx} d={d} />
                          ))}
                        </clipPath>
                      ))}
                    </defs>

                    {/* 宣紙原色底紙 */}
                    <rect x="0" y="0" width="600" height="600" fill="#FBF7EE" />

                    {/* 極淡套印裁切邊線 */}
                    <rect
                      x="24"
                      y="24"
                      width="552"
                      height="552"
                      fill="none"
                      stroke="#7E8983"
                      strokeWidth="0.9"
                      strokeDasharray="4 4"
                      opacity="0.4"
                    />

                    {/* 全幅未上色單色雕刻印版線稿 */}
                    <g
                      style={{
                        opacity: activeStationId ? 0.24 : 0.84,
                        mixBlendMode: 'multiply',
                        transition: 'opacity 220ms ease',
                      }}
                    >
                      <image
                        href={ASSETS.beipuRubberStampMaster}
                        x="36"
                        y="36"
                        width="528"
                        height="528"
                        filter={`url(#${baseFilterId})`}
                      />
                      <text
                        x="190"
                        y="293"
                        textAnchor="middle"
                        fill="#4F5754"
                        fontSize="8.2"
                        fontFamily="Noto Serif TC, serif"
                        fontWeight="700"
                        letterSpacing="0.8"
                      >
                        龍瑛宗文學館
                      </text>
                    </g>

                    {/* 滑鼠停留或點選對應站點時，以深炭墨凸顯該站未上色刻版區域 */}
                    {activeStationId && (
                      <g
                        style={{
                          mixBlendMode: 'multiply',
                        }}
                      >
                        <g clipPath={`url(#${clipId(activeStationId)})`}>
                          <image
                            href={ASSETS.beipuRubberStampMaster}
                            x="36"
                            y="36"
                            width="528"
                            height="528"
                            filter={`url(#${focusFilterId})`}
                          />
                        </g>
                        {activeStationId === 1 && (
                          <text
                            x="190"
                            y="293"
                            textAnchor="middle"
                            fill="#242B29"
                            fontSize="8.2"
                            fontFamily="Noto Serif TC, serif"
                            fontWeight="700"
                            letterSpacing="0.8"
                          >
                            龍瑛宗文學館
                          </text>
                        )}
                      </g>
                    )}
                  </svg>

                  {/* 畫布底部印版註記 */}
                  <div className="px-3.5 py-2 bg-[#F2EDE0] border-t border-[#5A6762]/20 flex items-center justify-between gap-2 text-[11px] text-[#4C5753]">
                    <span className="font-serif-tc font-semibold tracking-wide truncate">
                      {activeStation && activeLayer
                        ? `對位區域：${activeStation.shortName}（${activeLayer.plateName}）`
                        : '未上色原版線稿 · 六站雕刻印版合圖'}
                    </span>
                    <span className="font-mono text-[10px] text-[#6E7A74] shrink-0">
                      PLATE 0 / 6
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* 右側：六道待上色印版對照 */}
            <div className="lg:col-span-6 space-y-4">
              <div className="space-y-1.5">
                <p className="text-xs tracking-[0.2em] text-[#4A6352] font-serif-tc font-semibold">
                  六版對位說明
                </p>
                <p className="text-sm text-[#555F5B] leading-relaxed">
                  此幅為尚未著色的北埔山城套印原版。點選或移至下方各站色版，可在左側未上色印版查看對應雕刻位置；完成各站解密後，將於通行證中逐層印上專屬色彩。
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {STATIONS.map((st) => {
                  const unlocked = completedStations.includes(st.id);
                  const layer = STAMP_LAYERS.find((l) => l.stationId === st.id)!;
                  const isFocused = activeStationId === st.id;
                  return (
                    <button
                      key={st.id}
                      type="button"
                      onMouseEnter={() => setActiveStationId(st.id)}
                      onMouseLeave={() => setActiveStationId(null)}
                      onClick={() =>
                        setActiveStationId((prev) => (prev === st.id ? null : st.id))
                      }
                      className={`text-left p-3 border transition-colors cursor-pointer ${
                        isFocused
                          ? 'bg-[#FBF8F0] border-[#2C3332]/70'
                          : unlocked
                          ? 'bg-[#FBF8F0]/85 border-[#5A6762]/40 hover:border-[#2C3332]/55'
                          : 'bg-[#EFECE2]/60 border-dashed border-[#6E7A74]/45 hover:bg-[#F7F3EA]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-serif-tc font-bold text-xs text-[#2C3332]">
                          {st.shortName}
                        </span>
                        <span className="text-[11px] font-serif-tc text-[#5D6763]">
                          {unlocked ? '已套印' : '待上色'}
                        </span>
                      </div>
                      <p className="text-[11px] text-[#4C5753] mt-1 font-serif-tc">
                        {layer.plateName}
                      </p>
                      <p className="text-[11px] text-[#66726D] mt-0.5 line-clamp-1">
                        {layer.artworkElement}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* 最下方：接受任務主按鈕 */}
        <div className="pt-6 border-t border-[#5A6762]/20 flex justify-center">
          <button
            type="button"
            onClick={() => {
              soundEngine.playPageTurn();
              onAcceptMission();
            }}
            className="inline-flex items-center gap-2.5 px-9 py-3.5 bg-[#A34232] hover:bg-[#823023] text-[#FAF6EC] font-serif-tc font-bold text-base tracking-[0.2em] shadow-sm transition-colors cursor-pointer"
          >
            接受任務
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};

