import React, { useEffect, useRef, useState } from 'react';
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Columns2,
  Eye,
  GripHorizontal,
  Lock,
  MoveHorizontal,
  RotateCcw,
  X,
} from 'lucide-react';
import { ASSETS } from '../../data/assets';
import { InkImage } from '../InkImage';
import { SealStamp } from '../SealStamp';
import { soundEngine } from '../../utils/sound';

interface Station6PhotographyProps {
  photoCaptured: boolean;
  isCompleted: boolean;
  onCapturePhoto: () => void;
  onComplete: () => void;
}

interface PhotoClue {
  id: string;
  x: number;
  y: number;
  title: string;
  oldNote: string;
  modernNote: string;
}

interface TimeExhibit {
  id: 'citiangong' | 'zhongyuan' | 'market';
  filmCode: string;
  volLabel: string;
  title: string;
  subtitle: string;
  exifNote: string;
  oldImage: string;
  newImage: string;
  oldCaption: string;
  newCaption: string;
  /** 依原照構圖比例自適應外框，避免直式或橫式老照片被過度裁切 */
  frameClass: string;
  sideImageAspect: string;
  /** 針對現代實景照片的對齊位置微調（確保建築主體完整呈現） */
  newImagePosClass?: string;
  curatorialEssay: string;
  clues: PhotoClue[];
}

const TIME_EXHIBITS: TimeExhibit[] = [
  {
    id: 'citiangong',
    filmCode: 'FILM 01',
    volLabel: '卷壹',
    title: '慈天宮',
    subtitle: '百年正立面與晴空燕尾',
    exifNote: '35mm · f/5.6 · 1/125s · 北埔信仰核心',
    oldImage: ASSETS.photoCitiangongOld,
    newImage: ASSETS.photoCitiangongNew,
    oldCaption: '昔日慈天宮正影：三開間石雕龍柱、石獅與三道青石階',
    newCaption: '今日慈天宮晴空：金黃筒瓦、雙龍燕尾與清朗石板廣場',
    frameClass: 'w-full aspect-[3/2] max-h-[460px]',
    sideImageAspect: 'aspect-[3/2]',
    curatorialEssay:
      '慈天宮是北埔聚落的起點與心臟。早期黑白銀鹽正立面留影裡，三開間殿宇、高翹燕尾屋脊與成對蟠龍石柱靜靜映著素樸天色；當快門定格今日晴空，同一中軸線下的飛簷剪黏、雕龍石柱與三道石階依舊安穩佇立，讓百年香火在時代光影間綿延。',
    clues: [
      {
        id: 'ct-roof',
        x: 50,
        y: 28,
        title: '雙龍燕尾與屋脊剪黏',
        oldNote:
          '黑白舊影中，正殿高翹的單層斷檐燕尾屋脊與繁複剪黏雕飾在素淨天色下輪廓分明，展現清代客庄大廟氣度。',
        modernNote:
          '今日藍天白雲下，金黃琉璃筒瓦與交趾陶人物、雙龍護塔色彩華美，與昔日屋頂線條如出一轍。',
      },
      {
        id: 'ct-pillars',
        x: 37,
        y: 63,
        title: '蟠龍石柱與鎮殿石獅',
        oldNote:
          '中門兩側厚實的雕刻蟠龍石柱與蹲踞門前的石獅清晰可辨，深邃光影襯托出傳統石雕的溫潤古意。',
        modernNote:
          '百年石雕龍柱、石獅與木作窗格歷經歲月洗禮依舊安穩守望，見證著北埔老街世代流轉。',
      },
      {
        id: 'ct-steps',
        x: 50,
        y: 86,
        title: '三道對稱青石階與廟埕',
        oldNote:
          '昔日正殿前的三組石階與略帶草痕的樸實廟坪，忠實記錄下當年寧靜純樸的北埔客庄樣貌。',
        modernNote:
          '三道入口石階依舊對稱如初，前方鋪展為寬闊整潔的青石板廟埕，成為旅人與居民歇腳聚話的客廳。',
      },
    ],
  },
  {
    id: 'zhongyuan',
    filmCode: 'FILM 02',
    volLabel: '卷貳',
    title: '中元祭',
    subtitle: '百年豎燈篙與客庄普渡',
    exifNote: '50mm · f/4.0 · 1/125s · 農曆七月科儀',
    oldImage: ASSETS.photoZhongyuanOld,
    newImage: ASSETS.photoZhongyuanNew,
    oldCaption: '昔日中元祭盛況：斗笠傘海、帆布棚與高聳燈篙',
    newCaption: '今日中元祭藍調夜色：三支高聳青竹豎燈篙與紅燈籠',
    frameClass: 'w-full max-w-[430px] mx-auto aspect-[3/4]',
    sideImageAspect: 'aspect-[3/4]',
    curatorialEssay:
      '每年農曆七月，北埔慈天宮前立起高聳青竹「豎燈篙」，為無主孤魂指引前來受享普渡的方向。從黑白老照裡頭戴斗笠、撐著油紙傘的熙攘人群，到今日暮色藍調下高懸紅燈籠的挺拔竹影，客庄敬天惜福的百年儀式始終未曾斷絕。',
    clues: [
      {
        id: 'zy-poles',
        x: 47,
        y: 34,
        title: '高聳入雲的「豎燈篙」',
        oldNote:
          '黑白老照中直指天際的細長竹竿便是中元普渡標誌「燈篙」，向遠方召請四方好兄弟前來受祭。',
        modernNote:
          '今日夜幕初降時，三支連葉青竹依舊高立於廟埕中央，懸掛起溫暖明亮的紅色天燈與招魂幡。',
      },
      {
        id: 'zy-crowd',
        x: 56,
        y: 70,
        title: '廟埕祭典人潮與棚架',
        oldNote:
          '當年搭起三角形大帆布棚避暑遮雨，鄉民戴著斗笠與草帽簇擁廟坪，香煙嫋嫋升起。',
        modernNote:
          '如今搭起遮棚與明亮燈火，老街店鋪傍晚依然敞開門面，陪伴鄉親共度莊嚴又溫馨的中元夜。',
      },
      {
        id: 'zy-temple',
        x: 34,
        y: 52,
        title: '山影環抱的慈天宮背幕',
        oldNote:
          '濃鬱山嵐背後托起慈天宮屋脊與周邊傳統黑瓦民宅，展現早年北埔純樸靜謐的山城天際線。',
        modernNote:
          '夜色中金碧輝煌的慈天宮殿堂依然背倚層層山影，與前方的竹竿燈火構成跨越世代的構圖呼應。',
      },
    ],
  },
  {
    id: 'market',
    filmCode: 'FILM 03',
    volLabel: '卷參',
    title: '北埔市場',
    subtitle: '露天草坪墟市與紅磚圓場',
    exifNote: '35mm · f/5.6 · 1/250s · 客庄晨間市井',
    oldImage: ASSETS.photoMarketOld,
    newImage: ASSETS.photoMarketNew,
    oldCaption: '昔日露天草坪墟市：寬檐斗笠、竹編大簍與帆布攤棚',
    newCaption: '今日北埔公有市場：溫潤圓弧紅磚建築與晴朗街角',
    frameClass: 'w-full max-w-[540px] mx-auto aspect-[4/3]',
    sideImageAspect: 'aspect-[4/3]',
    newImagePosClass: 'object-bottom',
    curatorialEssay:
      '市集是最貼近地方呼吸的日常縮影。早期北埔墟市在草坪上搭起布棚，鄉親戴著尖頂斗笠彎腰在竹簍間挑選蔬果；如今這份熱絡被安放進造型優雅的圓弧紅磚「北埔市場」之中，高窗映著晨光，延續山城最鮮活的庶民風景。',
    clues: [
      {
        id: 'mk-baskets',
        x: 43,
        y: 76,
        title: '竹編大簍與斗笠身影',
        oldNote:
          '舊照前景圓滾的竹編大簍盛滿當季山產蔬果，身穿素色布衫、頭戴斗笠的買賣身影自然生動。',
        modernNote:
          '昔日露天竹簍攤販已移入遮風避雨的紅磚市場內部，依然保留清晨趕集挑選新鮮客庄食材的熱鬧氣息。',
      },
      {
        id: 'mk-facade',
        x: 50,
        y: 48,
        title: '從帆布帳篷到圓弧紅磚市場',
        oldNote:
          '早年僅以木柱與帆布撐起簡易市集棚架，背景裡孩童好奇張望、大人穿梭其間，充滿樸實生命力。',
        modernNote:
          '今日的北埔市場以柔和圓弧紅磚立面、整齊開窗與深色瓦頂呈現，成為融合客庄美感的在地地標。',
      },
      {
        id: 'mk-life',
        x: 74,
        y: 62,
        title: '不變的客庄採買節奏',
        oldNote:
          '赤腳捲起褲管前來趕集的背影，捕捉了台灣早期農村不經雕飾的真實生活感——正是紀實攝影最動人之處。',
        modernNote:
          '門前停放著街坊騎來採買的小機車與迎賓橫額「北埔市場歡迎您」，讓百年市集人情持續在日常流動。',
      },
    ],
  },
];

interface KeychainFilmFrame {
  id: string;
  frameNo: string;
  title: string;
  year: string;
  location: string;
  cameraSpec: string;
  image: string;
  note: string;
}

const DENG_ARCHIVE_ROLL: KeychainFilmFrame[] = [
  {
    id: 'roll-rainlane',
    frameNo: '01A',
    title: '北埔雨巷油紙傘',
    year: '1942',
    location: '新竹北埔・老街石板路',
    cameraSpec: 'Leica III · 50mm f/3.5',
    image: ASSETS.dengRollBeipuRain,
    note: '微雨細落的北埔老街，兩位客庄婦女撐著深色油紙傘步過濕潤石板路，木構亭仔腳映出淡雅山城水光。',
  },
  {
    id: 'roll-tamsui',
    frameNo: '02A',
    title: '淡水渡頭與觀音山',
    year: '1938',
    location: '台北淡水・河岸渡船頭',
    cameraSpec: 'Leica IIIa · 50mm f/2',
    image: ASSETS.dengRollTamsuiFerry,
    note: '經典寫實視角下的淡水河畔：木造舢舨輕泊岸邊，戴斗笠的渡口挑夫與晨霧中的觀音山構成從容詩意。',
  },
  {
    id: 'roll-tea',
    frameNo: '03A',
    title: '山城採茶婦女',
    year: '1951',
    location: '新竹北埔・丘陵茶園',
    cameraSpec: 'Leica IIIc · 35mm f/3.5',
    image: ASSETS.dengRollHakkaTea,
    note: '層巒雲霧間，頭戴花布斗笠、腰繫竹簍的客庄採茶婦女俯身摘採嫩芽，捕捉北埔茶鄉最動人的勞動身影。',
  },
  {
    id: 'roll-children',
    frameNo: '04A',
    title: '老宅院埕彈珠童趣',
    year: '1948',
    location: '新竹北埔・紅磚三合院',
    cameraSpec: 'Leica IIIc · 50mm f/2',
    image: ASSETS.dengRollCourtyardKids,
    note: '午後斜陽灑落紅磚老宅院埕，五名赤腳孩童蹲聚專注彈著玻璃珠，凝結戰後初期純真溫暖的人間情味。',
  },
];

export const Station6Photography: React.FC<Station6PhotographyProps> = ({
  photoCaptured,
  isCompleted,
  onCapturePhoto,
  onComplete,
}) => {
  const [activeExhibitId, setActiveExhibitId] =
    useState<TimeExhibit['id']>('citiangong');
  // 記錄每一組展覽是否已按下快門（若外部傳入 photoCaptured=true，預設第一組已定格）
  const [capturedIds, setCapturedIds] = useState<string[]>(
    photoCaptured ? ['citiangong'] : []
  );
  const [shutterPhase, setShutterPhase] = useState<'idle' | 'focusing' | 'flashing'>('idle');
  const [focusLocked, setFocusLocked] = useState<boolean>(false);
  const [showPhotoClueCard, setShowPhotoClueCard] = useState<boolean>(false);
  const shutterTimersRef = useRef<number[]>([]);
  // 檢視模式：'viewfinder'(未拍或回到舊影取景), 'compare'(左右滑動今昔對照), 'sideBySide'(雙聯並排對照)
  const [viewMode, setViewMode] = useState<'viewfinder' | 'compare' | 'sideBySide'>(
    photoCaptured ? 'compare' : 'viewfinder'
  );
  const [comparePos, setComparePos] = useState<number>(0);
  // 紀念選物：35mm 手拉底片鑰匙圈（預設微露片頭拉舌，直接手拉即可拉出 14%–100%，並點選檢視 4 張鄧南光風格老照片）
  const [filmPullPct, setFilmPullPct] = useState<number>(36);
  const [isDraggingFilm, setIsDraggingFilm] = useState<boolean>(false);
  const [selectedRollId, setSelectedRollId] = useState<string>(
    DENG_ARCHIVE_ROLL[0].id
  );
  const filmDragRef = useRef<{
    active: boolean;
    startX: number;
    startPull: number;
    moved: boolean;
    lastTickBucket: number;
  }>({
    active: false,
    startX: 0,
    startPull: 36,
    moved: false,
    lastTickBucket: 1,
  });

  const [activeClueId, setActiveClueId] = useState<string>(
    TIME_EXHIBITS[0].clues[0].id
  );
  const [justStamped, setJustStamped] = useState<boolean>(false);

  const activeRollFrame =
    DENG_ARCHIVE_ROLL.find((f) => f.id === selectedRollId) ||
    DENG_ARCHIVE_ROLL[0];
  const activeRollIndex = DENG_ARCHIVE_ROLL.findIndex(
    (f) => f.id === activeRollFrame.id
  );

  const handleFilmPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    filmDragRef.current = {
      active: true,
      startX: e.clientX,
      startPull: filmPullPct,
      moved: false,
      lastTickBucket: Math.floor(filmPullPct / 22),
    };
  };

  const handleFilmPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!filmDragRef.current.active) return;
    const dx = e.clientX - filmDragRef.current.startX;
    if (!filmDragRef.current.moved && Math.abs(dx) > 4) {
      filmDragRef.current.moved = true;
      setIsDraggingFilm(true);
      if (!e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.setPointerCapture(e.pointerId);
      }
    }
    if (!filmDragRef.current.moved) return;
    const dragSpan = 210;
    const nextPull = Math.max(
      18,
      Math.min(100, filmDragRef.current.startPull + (dx / dragSpan) * 100)
    );
    const bucket = Math.floor(nextPull / 18);
    if (bucket !== filmDragRef.current.lastTickBucket) {
      filmDragRef.current.lastTickBucket = bucket;
      soundEngine.playFilmWinderTick();
    }
    setFilmPullPct(nextPull);
  };

  const handleFilmPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!filmDragRef.current.active) return;
    const wasMoved = filmDragRef.current.moved;
    filmDragRef.current.active = false;
    setIsDraggingFilm(false);
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    if (wasMoved) {
      window.setTimeout(() => {
        filmDragRef.current.moved = false;
      }, 0);
    }
  };

  const handleSelectRollFrame = (frameId: string) => {
    if (filmDragRef.current.moved) return;
    soundEngine.playFilmWinderTick();
    setSelectedRollId(frameId);
    if (filmPullPct < 75) {
      setFilmPullPct(100);
    }
  };

  const activeExhibit =
    TIME_EXHIBITS.find((e) => e.id === activeExhibitId) || TIME_EXHIBITS[0];
  const isCurrentCaptured = capturedIds.includes(activeExhibit.id);
  const activeClue =
    activeExhibit.clues.find((c) => c.id === activeClueId) ||
    activeExhibit.clues[0];

  const clearShutterTimers = () => {
    shutterTimersRef.current.forEach((id) => window.clearTimeout(id));
    shutterTimersRef.current = [];
  };

  useEffect(() => {
    return () => clearShutterTimers();
  }, []);

  const handleSelectClue = (clueId: string, openMobileCard = true) => {
    soundEngine.playLensFocusClick();
    setActiveClueId(clueId);
    if (openMobileCard) {
      setShowPhotoClueCard(true);
    }
  };

  const handleSwitchExhibit = (exhibit: TimeExhibit) => {
    clearShutterTimers();
    setShutterPhase('idle');
    setFocusLocked(false);
    setShowPhotoClueCard(false);
    soundEngine.playFilmWinderTick();
    setActiveExhibitId(exhibit.id);
    setActiveClueId(exhibit.clues[0].id);
    setComparePos(0);
    if (capturedIds.includes(exhibit.id)) {
      if (viewMode === 'viewfinder') setViewMode('compare');
    } else {
      setViewMode('viewfinder');
    }
  };

  const handlePressShutter = () => {
    if (shutterPhase !== 'idle') return;
    clearShutterTimers();
    setShowPhotoClueCard(false);
    setShutterPhase('focusing');
    setFocusLocked(false);
    // 先啟動光學對焦畫面與對焦環微響，合焦鎖定後才擊發快門聲與顯影
    soundEngine.playCameraFocusLock();

    const tLock = window.setTimeout(() => {
      setFocusLocked(true);
    }, 390);

    const tShutter = window.setTimeout(() => {
      soundEngine.playShutterClick();
      setShutterPhase('flashing');
    }, 680);

    const tReveal = window.setTimeout(() => {
      setCapturedIds((prev) =>
        prev.includes(activeExhibit.id) ? prev : [...prev, activeExhibit.id]
      );
      setViewMode('compare');
      setComparePos(0);
      onCapturePhoto();
    }, 830);

    const tDone = window.setTimeout(() => {
      setShutterPhase('idle');
      setFocusLocked(false);
    }, 1260);

    shutterTimersRef.current = [tLock, tShutter, tReveal, tDone];
  };

  const canStamp = isCompleted || capturedIds.length >= TIME_EXHIBITS.length;

  const handleFinishStation = () => {
    if (!canStamp) {
      soundEngine.playWoodKnockWrong();
      return;
    }
    soundEngine.playStampThud();
    setJustStamped(true);
    onComplete();
  };

  return (
    <div className="space-y-8">
      {/* 館舍門面刊頭：鄧南光影像紀念館（柑園老宅 × 銀鹽紀實展間） */}
      <header className="xuan-paper archive-frame overflow-hidden border border-[#3C3530]/30">
        <div className="relative aspect-[16/8.2] sm:aspect-[16/7] w-full overflow-hidden bg-[#231E1A]">
          <img
            src={ASSETS.dengGalleryHero}
            alt="北埔鄧南光影像紀念館水彩繪卷"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover object-center select-none"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-[#171311]/92 via-[#171311]/35 to-transparent"
          />

          {/* 右上角直書展館小牌 */}
          <div
            aria-hidden="true"
            className="hidden sm:flex flex-col items-center absolute top-4 right-5 px-2 py-2.5 bg-[#FAF5EB]/92 border border-[#3C3530]/45 text-[#27221E] font-serif-tc text-[11px] tracking-[0.28em] shadow-xs"
            style={{ writingMode: 'vertical-rl' }}
          >
            柑園光影 · 銀鹽記憶
          </div>

          <div className="absolute inset-x-0 bottom-0 p-5 sm:p-7 flex flex-col sm:flex-row sm:items-end justify-between gap-3 text-[#F7F2E8]">
            <div className="space-y-1.5 max-w-2xl">
              <p className="text-[11px] sm:text-xs tracking-[0.24em] text-[#DEC7A0] font-serif-tc">
                第六站 · 鄧南光影像紀念館 · 北埔今昔紀實光影展
              </p>
              <h3 className="font-serif-tc text-2xl sm:text-[28px] font-bold tracking-wider text-[#FFFDF8] leading-snug">
                光影顯影：跨越世代的三幕北埔今昔
              </h3>
              <p className="font-serif-tc text-xs sm:text-sm text-[#EAE0CE]/95 leading-relaxed">
                「在快門開闔的百分之一秒裡，黑白銀鹽凝結了北埔的廟埕夜色、中元燈篙與市井笑語，靜靜等待今日旅人以鏡頭再次回應。」
              </p>
            </div>
            <span className="font-mono text-[11px] tracking-[0.16em] text-[#D8C29E] whitespace-nowrap shrink-0 tabular-nums">
              35mm ARCHIVE · {capturedIds.length}/3 卷已顯影
            </span>
          </div>
        </div>

        {/* 展覽館白牆導覽條 */}
        <div className="px-5 sm:px-7 py-3 bg-[#F3EEE4] border-t border-[#3C3530]/20 flex flex-wrap items-center justify-between gap-x-6 gap-y-1.5 text-xs font-serif-tc text-[#3C3530]">
          <span className="font-bold tracking-[0.2em] text-[#922D48]">
            特展三組今昔對照
          </span>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[#59514A] tracking-wider">
            <span>卷壹 · 慈天宮</span>
            <span aria-hidden="true" className="opacity-45">·</span>
            <span>卷貳 · 中元祭</span>
            <span aria-hidden="true" className="opacity-45">·</span>
            <span>卷參 · 北埔市場</span>
          </div>
        </div>
      </header>

      {/* 35mm 銀鹽底片捲軸切換列 + 暗房取景對照主舞台 */}
      <section className="bg-[#181513] border border-[#3A322C] p-4 sm:p-6 shadow-[0_22px_44px_-16px_rgba(20,16,13,0.62)] text-[#F4EFE4] space-y-5">
        {/* 頂部 35mm 底片捲切換列（含膠捲齒孔視覺） */}
        <div className="space-y-3 border-b border-[#F4EFE4]/12 pb-5">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <span className="font-serif-tc font-bold text-sm tracking-[0.2em] text-[#FAF5EB]">
                館藏底片聯絡表
              </span>
              <span className="text-[11px] font-mono text-[#A89E91]">
                CONTACT SHEET · SELECT ROLL
              </span>
            </div>
            <span className="text-[11px] font-serif-tc text-[#D6BE96]">
              點選不同膠捲主題，細看三組北埔今昔對比
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {TIME_EXHIBITS.map((exhibit) => {
              const active = exhibit.id === activeExhibit.id;
              const done = capturedIds.includes(exhibit.id);
              return (
                <button
                  key={exhibit.id}
                  type="button"
                  onClick={() => handleSwitchExhibit(exhibit)}
                  className={`group relative text-left p-2.5 border transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D6BE96] ${
                    active
                      ? 'border-[#D6BE96] bg-[#26211D]'
                      : 'border-[#F4EFE4]/15 bg-[#1F1B18] hover:border-[#F4EFE4]/35 hover:bg-[#25201C]'
                  }`}
                >
                  {/* 迷你底片齒孔裝飾線 */}
                  <div
                    aria-hidden="true"
                    className="flex items-center justify-between mb-2 px-0.5 opacity-45"
                  >
                    {Array.from({ length: 8 }).map((_, i) => (
                      <span
                        key={i}
                        className="w-2.5 h-1.5 rounded-[1px] bg-[#F4EFE4]/40"
                      />
                    ))}
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="w-16 h-12 shrink-0 overflow-hidden bg-[#100E0C] border border-[#F4EFE4]/20">
                      <img
                        src={exhibit.oldImage}
                        alt={`${exhibit.title}老照片縮圖`}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover grayscale contrast-110 transition-transform duration-300 group-hover:scale-105"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-1.5">
                        <span className="font-mono text-[10px] tracking-wider text-[#D6BE96]">
                          {exhibit.filmCode}
                        </span>
                        <span
                          className={`text-[10px] font-serif-tc ${
                            done ? 'text-[#9EC4AE]' : 'text-[#A69C90]'
                          }`}
                        >
                          {done ? '已顯影' : '待顯影'}
                        </span>
                      </div>
                      <p className="font-serif-tc font-bold text-sm text-[#FFFDF8] mt-0.5 truncate">
                        {exhibit.volLabel} · {exhibit.title}
                      </p>
                      <p className="text-[11px] text-[#BEB4A6] truncate">
                        {exhibit.subtitle}
                      </p>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* 機身取景資訊列 + 檢視模式切換 */}
        <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="space-y-0.5">
            <div className="flex flex-wrap items-baseline gap-2">
              <span className="font-serif-tc font-bold text-base tracking-[0.16em] text-[#FFFDF8]">
                {activeExhibit.volLabel}・{activeExhibit.title}今昔對比
              </span>
              <span className="text-[#D6BE96] font-serif-tc">
                {activeExhibit.subtitle}
              </span>
            </div>
            <p className="font-mono text-[11px] text-[#9E9487] tracking-wide">
              {activeExhibit.exifNote}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                soundEngine.playLensFocusClick();
                setViewMode('viewfinder');
              }}
              className={`px-3 py-1.5 text-xs font-serif-tc border transition-colors cursor-pointer whitespace-nowrap ${
                viewMode === 'viewfinder'
                  ? 'bg-[#FAF5EB] text-[#181513] border-[#FAF5EB] font-bold'
                  : 'border-[#F4EFE4]/25 text-[#D8CFC1] hover:border-[#F4EFE4]/55'
              }`}
            >
              舊影取景
            </button>
            <button
              type="button"
              onClick={() => {
                soundEngine.playLensFocusClick();
                if (viewMode === 'viewfinder') setComparePos(0);
                setViewMode('compare');
              }}
              className={`px-3 py-1.5 text-xs font-serif-tc border inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
                viewMode === 'compare'
                  ? 'bg-[#FAF5EB] text-[#181513] border-[#FAF5EB] font-bold'
                  : 'border-[#F4EFE4]/25 text-[#D8CFC1] hover:border-[#F4EFE4]/55'
              }`}
            >
              <Eye className="w-3.5 h-3.5" />
              滑動今昔對照
            </button>
            <button
              type="button"
              onClick={() => {
                soundEngine.playLensFocusClick();
                setViewMode('sideBySide');
              }}
              className={`px-3 py-1.5 text-xs font-serif-tc border inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
                viewMode === 'sideBySide'
                  ? 'bg-[#FAF5EB] text-[#181513] border-[#FAF5EB] font-bold'
                  : 'border-[#F4EFE4]/25 text-[#D8CFC1] hover:border-[#F4EFE4]/55'
              }`}
            >
              <Columns2 className="w-3.5 h-3.5" />
              雙聯並排展框
            </button>
          </div>
        </div>

        {/* 展覽照片主畫框 ＋ 同頁即時 1/2/3 解說與機械快門座 */}
        {viewMode === 'sideBySide' ? (
          /* 雙聯並排美術館展框：完整並置昔日與今日 */
          <div className="space-y-5">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
              <figure className="bg-[#FAF6EE] p-3 sm:p-4 text-[#27221E] shadow-md space-y-2.5">
                <div
                  className={`relative w-full ${activeExhibit.sideImageAspect} overflow-hidden bg-[#14110F]`}
                >
                  <InkImage
                    src={activeExhibit.oldImage}
                    alt={activeExhibit.oldCaption}
                    fallbackTitle={`${activeExhibit.title}老照片`}
                    className="w-full h-full object-cover"
                  />
                  <span className="absolute top-2.5 left-2.5 px-2 py-0.5 bg-[#181513]/82 text-[#FAF5EB] font-serif-tc text-[11px] tracking-widest">
                    昔 · 黑白銀鹽記憶
                  </span>
                </div>
                <figcaption className="flex items-baseline justify-between gap-2 pt-0.5">
                  <span className="font-serif-tc text-xs font-bold text-[#27221E]">
                    {activeExhibit.oldCaption}
                  </span>
                  <span className="font-mono text-[10px] text-[#7A7066] shrink-0">
                    PAST
                  </span>
                </figcaption>
              </figure>

              <figure className="bg-[#FAF6EE] p-3 sm:p-4 text-[#27221E] shadow-md space-y-2.5">
                <div
                  className={`relative w-full ${activeExhibit.sideImageAspect} overflow-hidden bg-[#14110F]`}
                >
                  <InkImage
                    src={activeExhibit.newImage}
                    alt={activeExhibit.newCaption}
                    fallbackTitle={`${activeExhibit.title}今日實景`}
                    className={`w-full h-full object-cover ${activeExhibit.newImagePosClass || 'object-center'}`}
                  />
                  <span className="absolute top-2.5 left-2.5 px-2 py-0.5 bg-[#922D48]/90 text-[#FAF5EB] font-serif-tc text-[11px] tracking-widest">
                    今 · 北埔當代實景
                  </span>
                </div>
                <figcaption className="flex items-baseline justify-between gap-2 pt-0.5">
                  <span className="font-serif-tc text-xs font-bold text-[#27221E]">
                    {activeExhibit.newCaption}
                  </span>
                  <span className="font-mono text-[10px] text-[#922D48] shrink-0">
                    PRESENT
                  </span>
                </figcaption>
              </figure>
            </div>

            {/* 雙聯展框同頁即時 1/2/3 解說列 */}
            <div className="bg-[#211C19] border border-[#F4EFE4]/15 p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-1.5">
                  {activeExhibit.clues.map((clue, idx) => {
                    const active = clue.id === activeClue.id;
                    return (
                      <button
                        key={clue.id}
                        type="button"
                        onClick={() => handleSelectClue(clue.id, false)}
                        className={`px-3 py-1.5 text-xs font-serif-tc border transition-colors cursor-pointer ${
                          active
                            ? 'border-[#D6BE96] bg-[#922D48] text-[#FFFDF8] font-bold'
                            : 'border-[#F4EFE4]/20 bg-[#181513] text-[#D8CFC1] hover:border-[#F4EFE4]/45'
                        }`}
                      >
                        {idx + 1} · {clue.title}
                      </button>
                    );
                  })}
                </div>
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playLensFocusClick();
                    setViewMode('viewfinder');
                  }}
                  className="px-3.5 py-1.5 text-xs font-serif-tc border border-[#F4EFE4]/30 text-[#E6DEC8] hover:border-[#F4EFE4]/65 cursor-pointer inline-flex items-center gap-1.5 whitespace-nowrap"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  回到舊影取景重拍
                </button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs sm:text-sm">
                <div className="p-3 bg-[#171412] border border-[#F4EFE4]/10 space-y-1">
                  <p className="text-[11px] tracking-[0.2em] text-[#D6BE96] font-serif-tc font-bold">
                    昔日黑白影像觀察
                  </p>
                  <p className="text-[#EAE2D6] leading-relaxed">{activeClue.oldNote}</p>
                </div>
                <div className="p-3 bg-[#171412] border border-[#922D48]/35 space-y-1">
                  <p className="text-[11px] tracking-[0.2em] text-[#E6A2B3] font-serif-tc font-bold">
                    今日北埔實景呼應
                  </p>
                  <p className="text-[#EAE2D6] leading-relaxed">{activeClue.modernNote}</p>
                </div>
              </div>
            </div>
          </div>
        ) : (
          /* 單框暗房觀景窗 / 左右滑動今昔拉簾 ＋ 右側同屏即時解說與擬真相機快門座 */
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
            {/* 左側：觀景窗主畫面 */}
            <div className="lg:col-span-7 bg-[#100E0C] border border-[#F4EFE4]/15 p-3 sm:p-4 flex flex-col justify-center">
              <div
                className={`relative ${activeExhibit.frameClass} overflow-hidden bg-[#0A0908] border border-[#F4EFE4]/20 select-none`}
              >
                {viewMode === 'viewfinder' ? (
                  <>
                    <div
                      className={`w-full h-full ${
                        shutterPhase === 'focusing' ? 'animate-camera-rack-focus' : ''
                      }`}
                    >
                      <InkImage
                        src={activeExhibit.oldImage}
                        alt={activeExhibit.oldCaption}
                        fallbackTitle={`${activeExhibit.title}老照片`}
                        className="w-full h-full object-cover"
                      />
                    </div>

                    {/* 復古 Leica 旁軸觀景窗四角亮框與中央對焦環 */}
                    <div
                      aria-hidden="true"
                      className="absolute inset-4 sm:inset-5 pointer-events-none"
                    >
                      <span className="absolute top-0 left-0 w-5 h-5 border-t border-l border-[#FAF5EB]/70" />
                      <span className="absolute top-0 right-0 w-5 h-5 border-t border-r border-[#FAF5EB]/70" />
                      <span className="absolute bottom-0 left-0 w-5 h-5 border-b border-l border-[#FAF5EB]/70" />
                      <span className="absolute bottom-0 right-0 w-5 h-5 border-b border-r border-[#FAF5EB]/70" />
                      {shutterPhase !== 'focusing' && (
                        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-10 h-10 border border-[#FAF5EB]/40 rounded-full" />
                      )}
                    </div>

                    {/* 按下快門時：真實光學對焦畫面（先收束對焦框並合焦鎖定，再擊發快門聲） */}
                    {shutterPhase === 'focusing' && (
                      <div
                        aria-live="polite"
                        className="absolute inset-0 z-25 pointer-events-none flex items-center justify-center bg-[#0D0B09]/24"
                      >
                        {/* 頂部觀景窗測光與合焦狀態條 */}
                        <div className="absolute top-3 left-1/2 -translate-x-1/2 px-3 py-1 bg-[#120F0D]/88 border border-[#F4EFE4]/25 flex items-center gap-2 font-mono text-[11px] tracking-wider shadow-md">
                          <span
                            className={`w-2 h-2 rounded-full ${
                              focusLocked
                                ? 'bg-[#6EE7A0] shadow-[0_0_8px_#6EE7A0]'
                                : 'bg-[#F0C97A] animate-pulse'
                            }`}
                          />
                          <span className={focusLocked ? 'text-[#A7F3C4]' : 'text-[#F5DFA8]'}>
                            {focusLocked ? 'AF 合焦鎖定 · LOCK' : 'AF 光學對焦中…'}
                          </span>
                          <span className="text-[#A89E91]">1/125s · f/5.6</span>
                        </div>

                        {/* 中央動態收束裂像對焦框 */}
                        <div className="relative w-28 h-28 sm:w-32 sm:h-32 animate-focus-bracket flex items-center justify-center">
                          <span
                            className={`absolute top-0 left-0 w-6 h-6 border-t-2 border-l-2 transition-colors duration-150 ${
                              focusLocked ? 'border-[#6EE7A0]' : 'border-[#F5DFA8]'
                            }`}
                          />
                          <span
                            className={`absolute top-0 right-0 w-6 h-6 border-t-2 border-r-2 transition-colors duration-150 ${
                              focusLocked ? 'border-[#6EE7A0]' : 'border-[#F5DFA8]'
                            }`}
                          />
                          <span
                            className={`absolute bottom-0 left-0 w-6 h-6 border-b-2 border-l-2 transition-colors duration-150 ${
                              focusLocked ? 'border-[#6EE7A0]' : 'border-[#F5DFA8]'
                            }`}
                          />
                          <span
                            className={`absolute bottom-0 right-0 w-6 h-6 border-b-2 border-r-2 transition-colors duration-150 ${
                              focusLocked ? 'border-[#6EE7A0]' : 'border-[#F5DFA8]'
                            }`}
                          />
                          {/* 經典裂像對焦圓環與十字準線 */}
                          <div
                            className={`w-12 h-12 rounded-full border transition-colors duration-150 flex items-center justify-center ${
                              focusLocked
                                ? 'border-[#6EE7A0]/95 shadow-[0_0_16px_rgba(110,231,160,0.45)]'
                                : 'border-[#F5DFA8]/85'
                            }`}
                          >
                            <span
                              className={`w-2 h-2 rounded-full transition-colors duration-150 ${
                                focusLocked ? 'bg-[#6EE7A0]' : 'bg-[#F5DFA8]'
                              }`}
                            />
                          </div>
                          <span
                            className={`absolute left-1/2 -translate-x-1/2 -top-2.5 w-px h-3 ${
                              focusLocked ? 'bg-[#6EE7A0]/80' : 'bg-[#F5DFA8]/70'
                            }`}
                          />
                          <span
                            className={`absolute left-1/2 -translate-x-1/2 -bottom-2.5 w-px h-3 ${
                              focusLocked ? 'bg-[#6EE7A0]/80' : 'bg-[#F5DFA8]/70'
                            }`}
                          />
                          <span
                            className={`absolute top-1/2 -translate-y-1/2 -left-2.5 h-px w-3 ${
                              focusLocked ? 'bg-[#6EE7A0]/80' : 'bg-[#F5DFA8]/70'
                            }`}
                          />
                          <span
                            className={`absolute top-1/2 -translate-y-1/2 -right-2.5 h-px w-3 ${
                              focusLocked ? 'bg-[#6EE7A0]/80' : 'bg-[#F5DFA8]/70'
                            }`}
                          />
                        </div>
                      </div>
                    )}

                    {/* 該組照片專屬 1、2、3 觀察線索標記（點擊立即於同畫面顯現解說） */}
                    {shutterPhase === 'idle' &&
                      activeExhibit.clues.map((clue, idx) => {
                        const isSelected = activeClue.id === clue.id;
                        return (
                          <button
                            key={clue.id}
                            type="button"
                            onClick={() => handleSelectClue(clue.id, true)}
                            style={{ left: `${clue.x}%`, top: `${clue.y}%` }}
                            className={`absolute -translate-x-1/2 -translate-y-1/2 w-8 h-8 rounded-full font-serif-tc text-xs font-bold flex items-center justify-center transition-transform cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FAF5EB] z-10 ${
                              isSelected
                                ? 'bg-[#922D48] text-[#FAF5EB] scale-115 ring-4 ring-[#FAF5EB]/55 shadow-lg'
                                : 'bg-[#FAF5EB]/94 text-[#181513] hover:scale-110 shadow-md'
                            }`}
                            aria-label={`查看影像線索 ${idx + 1}：${clue.title}`}
                          >
                            {idx + 1}
                          </button>
                        );
                      })}

                    {/* 行動裝置／窄螢幕：點擊 1、2、3 後直接於照片內下方浮現即時解說卡，免往下滑 */}
                    {showPhotoClueCard && shutterPhase === 'idle' && (
                      <div className="lg:hidden absolute inset-x-2.5 bottom-2.5 z-20 bg-[#171311]/95 backdrop-blur-sm border border-[#D6BE96]/55 p-3 text-[#FAF5EB] shadow-xl space-y-2">
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-1.5 min-w-0">
                            {activeExhibit.clues.map((clue, idx) => (
                              <button
                                key={clue.id}
                                type="button"
                                onClick={() => handleSelectClue(clue.id, true)}
                                className={`w-6 h-6 rounded-full text-[11px] font-serif-tc font-bold cursor-pointer shrink-0 ${
                                  clue.id === activeClue.id
                                    ? 'bg-[#922D48] text-[#FFFDF8]'
                                    : 'bg-[#FAF5EB]/15 text-[#D8CFC1]'
                                }`}
                              >
                                {idx + 1}
                              </button>
                            ))}
                            <span className="font-serif-tc font-bold text-xs text-[#FFFDF8] truncate ml-1">
                              {activeClue.title}
                            </span>
                          </div>
                          <button
                            type="button"
                            onClick={() => setShowPhotoClueCard(false)}
                            aria-label="收合影像解說"
                            className="p-1 text-[#BEB4A6] hover:text-[#FFFDF8] cursor-pointer shrink-0"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                        <p className="text-[11.5px] leading-relaxed text-[#EAE2D6]">
                          <span className="text-[#D6BE96] font-bold">昔：</span>
                          {activeClue.oldNote}
                        </p>
                        <p className="text-[11.5px] leading-relaxed text-[#F2E5E9]">
                          <span className="text-[#E6A2B3] font-bold">今：</span>
                          {activeClue.modernNote}
                        </p>
                      </div>
                    )}

                    {(!showPhotoClueCard || shutterPhase !== 'idle') && (
                      <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between gap-2 pointer-events-none">
                        <span className="px-2.5 py-1 bg-[#14110F]/82 text-[#FAF5EB] text-xs font-serif-tc">
                          {activeExhibit.oldCaption}
                        </span>
                      </div>
                    )}
                  </>
                ) : (
                  /* 按下快門後直接呈現完整現代照片，滑動滾輪停泊於左方，向右拖曳浮現黑白舊影 */
                  <>
                    <InkImage
                      src={activeExhibit.newImage}
                      alt={activeExhibit.newCaption}
                      className={`absolute inset-0 w-full h-full object-cover ${activeExhibit.newImagePosClass || 'object-center'}`}
                    />
                    <div
                      className="absolute inset-0 overflow-hidden"
                      style={{ clipPath: `inset(0 ${100 - comparePos}% 0 0)` }}
                    >
                      <InkImage
                        src={activeExhibit.oldImage}
                        alt={activeExhibit.oldCaption}
                        className="w-full h-full object-cover"
                      />
                    </div>

                    {/* 今昔顯影分隔細線（停泊最左端時淡隱，避免遮蔽現代照片邊緣） */}
                    <div
                      aria-hidden="true"
                      className={`absolute top-0 bottom-0 w-0.5 bg-[#FAF5EB]/95 pointer-events-none shadow-[0_0_12px_rgba(0,0,0,0.68)] transition-opacity duration-200 ${
                        comparePos > 1 ? 'opacity-100' : 'opacity-0'
                      }`}
                      style={{ left: `${comparePos}%` }}
                    />

                    {/* Leica 風格黃銅刻紋滑動滾輪（初始停泊於左方且完整可見） */}
                    <div
                      aria-hidden="true"
                      className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none z-10 flex items-center"
                      style={{
                        left: `clamp(24px, ${comparePos}%, calc(100% - 24px))`,
                      }}
                    >
                      <div className="relative w-11 h-11 rounded-full bg-gradient-to-br from-[#FBF6EA] via-[#EFE5D1] to-[#D6C3A0] text-[#1D1814] flex items-center justify-center shadow-[0_6px_18px_rgba(0,0,0,0.55)] border-2 border-[#9B7E4F] ring-2 ring-[#181513]/40">
                        <span className="absolute inset-1 rounded-full border border-dashed border-[#8E6F3E]/55" />
                        <MoveHorizontal className="w-4 h-4 relative z-10" />
                      </div>
                      {comparePos <= 6 && (
                        <span className="ml-2 px-2.5 py-1 bg-[#14110F]/82 border border-[#D6BE96]/45 text-[#FAF5EB] font-serif-tc text-[11px] tracking-[0.16em] whitespace-nowrap inline-flex items-center gap-0.5 shadow-md">
                          由左向右拉動・顯影舊照
                          <ChevronRight className="w-3.5 h-3.5 text-[#DEC7A0]" />
                        </span>
                      )}
                    </div>

                    <div
                      className={`absolute top-3 left-3 px-2.5 py-1 bg-[#14110F]/84 text-[#FAF5EB] text-xs font-serif-tc tracking-wider pointer-events-none transition-opacity duration-200 ${
                        comparePos >= 15 ? 'opacity-100' : 'opacity-0'
                      }`}
                    >
                      昔 · 黑白舊影
                    </div>
                    <div
                      className={`absolute top-3 right-3 px-2.5 py-1 bg-[#922D48]/88 text-[#FAF5EB] text-xs font-serif-tc tracking-wider pointer-events-none transition-opacity duration-200 ${
                        comparePos <= 85 ? 'opacity-100' : 'opacity-0'
                      }`}
                    >
                      今 · 現代北埔
                    </div>

                    <input
                      type="range"
                      min={0}
                      max={100}
                      value={comparePos}
                      aria-label={`從左方滑動滾輪比較${activeExhibit.title}今昔照片`}
                      onChange={(e) => {
                        soundEngine.playSliderSweep();
                        setComparePos(Number(e.target.value));
                      }}
                      className="absolute inset-0 w-full h-full opacity-0 cursor-ew-resize z-20"
                    />
                  </>
                )}

                {/* 復古快門閃光動畫 */}
                {shutterPhase === 'flashing' && (
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-[#FFFDF8] animate-camera-flash z-30 pointer-events-none"
                  />
                )}
              </div>
            </div>

            {/* 右側：同頁即時 1、2、3 影像解說面板 ＋ 機械相機快門按鍵座 */}
            <div className="lg:col-span-5 flex flex-col justify-between gap-4 bg-[#201C19] border border-[#F4EFE4]/15 p-4 sm:p-5">
              {/* 上半部：點按照片 1、2、3 或此處編號即刻閱讀解說，無須往下捲動 */}
              <div className="space-y-3.5">
                <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-[#F4EFE4]/12">
                  <span className="font-serif-tc font-bold text-xs tracking-[0.2em] text-[#D6BE96]">
                    影像細部解說 · 點選 1 / 2 / 3 即看
                  </span>
                  <span className="font-mono text-[10px] text-[#9E9487]">
                    CLUE 0{activeExhibit.clues.findIndex((c) => c.id === activeClue.id) + 1} / 03
                  </span>
                </div>

                {/* 1、2、3 編號快速切換列 */}
                <div className="grid grid-cols-3 gap-2">
                  {activeExhibit.clues.map((clue, idx) => {
                    const active = clue.id === activeClue.id;
                    return (
                      <button
                        key={clue.id}
                        type="button"
                        onClick={() => handleSelectClue(clue.id, false)}
                        className={`px-2.5 py-2 text-left border transition-colors cursor-pointer ${
                          active
                            ? 'border-[#D6BE96] bg-[#922D48] text-[#FFFDF8]'
                            : 'border-[#F4EFE4]/18 bg-[#181513] text-[#D8CFC1] hover:border-[#F4EFE4]/45'
                        }`}
                      >
                        <div className="flex items-center gap-1.5">
                          <span
                            className={`w-5 h-5 rounded-full text-[11px] font-serif-tc font-bold flex items-center justify-center shrink-0 ${
                              active
                                ? 'bg-[#FFFDF8] text-[#922D48]'
                                : 'bg-[#FAF5EB]/15 text-[#FAF5EB]'
                            }`}
                          >
                            {idx + 1}
                          </span>
                          <span className="font-serif-tc text-[11px] font-bold truncate">
                            細節 {idx + 1}
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>

                {/* 當前選中細節解說內容 */}
                <div className="space-y-3 pt-0.5">
                  <h4 className="font-serif-tc text-base font-bold text-[#FFFDF8] tracking-wide">
                    {activeClue.title}
                  </h4>

                  <div className="p-3 bg-[#171412] border border-[#F4EFE4]/12 space-y-1">
                    <p className="text-[11px] tracking-[0.18em] text-[#D6BE96] font-serif-tc font-bold">
                      昔日黑白影像觀察
                    </p>
                    <p className="text-xs sm:text-[13px] text-[#E6DDD0] leading-relaxed">
                      {activeClue.oldNote}
                    </p>
                  </div>

                  <div className="p-3 bg-[#171412] border border-[#922D48]/38 space-y-1">
                    <p className="text-[11px] tracking-[0.18em] text-[#E6A2B3] font-serif-tc font-bold">
                      今日北埔實景呼應
                    </p>
                    <p className="text-xs sm:text-[13px] text-[#E6DDD0] leading-relaxed">
                      {activeClue.modernNote}
                    </p>
                  </div>
                </div>
              </div>

              {/* 下半部：精工復古黃銅旁軸相機機頂快門座 */}
              <div className="pt-4 border-t border-[#D6BE96]/20 space-y-3">
                {viewMode === 'viewfinder' ? (
                  <div className="relative overflow-hidden bg-gradient-to-b from-[#241E1A] via-[#191512] to-[#120F0D] border border-[#C9AC77]/38 px-4 py-4 shadow-[inset_0_1px_0_rgba(248,231,191,0.16),0_14px_28px_-12px_rgba(0,0,0,0.85)]">
                    {/* 機頂髮絲紋拉絲光澤與四角精密黃銅定位線 */}
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#EED6A4]/50 to-transparent"
                    />
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute top-1.5 left-1.5 w-2 h-2 border-t border-l border-[#C9AC77]/45"
                    />
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute top-1.5 right-1.5 w-2 h-2 border-t border-r border-[#C9AC77]/45"
                    />
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute bottom-1.5 left-1.5 w-2 h-2 border-b border-l border-[#C9AC77]/45"
                    />
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute bottom-1.5 right-1.5 w-2 h-2 border-b border-r border-[#C9AC77]/45"
                    />

                    {/* 機頂蝕刻快門速度刻盤與計片窗 */}
                    <div className="flex items-center justify-between gap-2 pb-2.5 mb-3 border-b border-[#C9AC77]/18">
                      <div className="flex items-center gap-2 font-mono text-[9.5px] tracking-[0.18em] text-[#9E907C]">
                        <span>B</span>
                        <span className="opacity-35">·</span>
                        <span>60</span>
                        <span className="opacity-35">·</span>
                        <span className="text-[#EED49F] font-semibold relative">
                          125
                          <span
                            aria-hidden="true"
                            className="inline-block w-1 h-1 rounded-full bg-[#B53755] ml-1 align-middle shadow-[0_0_5px_rgba(181,55,85,0.75)]"
                          />
                        </span>
                        <span className="opacity-35">·</span>
                        <span>250</span>
                        <span className="opacity-35">·</span>
                        <span>500</span>
                      </div>
                      <span className="font-mono text-[9.5px] tracking-[0.2em] text-[#C8B28B] bg-[#0F0C0A] border border-[#C9AC77]/25 px-1.5 py-0.5 shadow-[inset_0_1px_3px_rgba(0,0,0,0.85)]">
                        EXP 0{TIME_EXHIBITS.findIndex((item) => item.id === activeExhibit.id) + 1}
                      </span>
                    </div>

                    <div className="flex items-center justify-between gap-4">
                      <div className="space-y-1 min-w-0">
                        <p className="font-mono text-[9.5px] tracking-[0.22em] text-[#C7B089]/85">
                          LEITZ-STYLE · SHUTTER DECK
                        </p>
                        <p className="font-serif-tc font-bold text-sm text-[#FCF7EC] tracking-wide">
                          {shutterPhase === 'focusing'
                            ? focusLocked
                              ? '合焦鎖定・快門釋放中'
                              : '裂像對焦中・請稍候…'
                            : `按下快門・顯影今日${activeExhibit.title}`}
                        </p>
                        <p className="text-[11px] text-[#ABA091] leading-snug">
                          輕壓右側黃銅機械快門，對焦鎖定後清脆落門顯影。
                        </p>
                      </div>

                      {/* 精工復古旁軸相機快門總成（捲片扳手飾弧＋密齒滾花黃銅護環＋內凹車紋古金快門鈕） */}
                      <div className="relative shrink-0 pr-0.5 py-0.5 flex items-center justify-center">
                        {/* 復古黃銅過片撥桿弧形剪影（機頂細節） */}
                        <span
                          aria-hidden="true"
                          className="pointer-events-none absolute -left-3.5 bottom-1.5 w-11 h-3.5 rounded-full -rotate-[22deg] border border-[#DFC48E]/40 shadow-[0_4px_10px_rgba(0,0,0,0.75)]"
                          style={{
                            background:
                              'linear-gradient(180deg, #D9BC84 0%, #9E7D44 52%, #59431E 100%)',
                          }}
                        />

                        <button
                          type="button"
                          disabled={shutterPhase !== 'idle'}
                          onClick={handlePressShutter}
                          aria-label={`按下相機快門，對焦並顯影今日${activeExhibit.title}`}
                          className={`group relative w-[82px] h-[82px] rounded-full flex items-center justify-center transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E8CE96] ${
                            shutterPhase !== 'idle'
                              ? 'cursor-wait'
                              : 'cursor-pointer'
                          }`}
                          style={{
                            background:
                              'radial-gradient(circle at 32% 24%, #3D3329 0%, #1A1511 65%, #0C0907 100%)',
                            boxShadow:
                              shutterPhase === 'focusing' && focusLocked
                                ? '0 0 0 2.5px rgba(110,231,160,0.78), 0 0 18px rgba(110,231,160,0.28), 0 12px 24px rgba(0,0,0,0.85)'
                                : shutterPhase === 'focusing'
                                  ? '0 0 0 2.5px rgba(238,207,140,0.78), 0 0 16px rgba(238,207,140,0.25), 0 12px 24px rgba(0,0,0,0.85)'
                                  : '0 0 0 1px rgba(226,198,142,0.38), 0 12px 24px rgba(0,0,0,0.85), inset 0 2px 4px rgba(0,0,0,0.85)',
                          }}
                        >
                          {/* 第一層：密齒精密滾花古銅外環（repeating-conic-gradient 呈現真實車床刻齒） */}
                          <span
                            aria-hidden="true"
                            className="absolute inset-[3px] rounded-full pointer-events-none"
                            style={{
                              background:
                                'repeating-conic-gradient(from 0deg, #EED6A1 0deg 2deg, #7C6032 2deg 4.2deg, #C7A464 4.2deg 6deg)',
                              boxShadow:
                                'inset 0 1px 1.5px rgba(255,247,225,0.65), inset 0 -1.5px 2px rgba(32,22,10,0.8)',
                            }}
                          />

                          {/* 第二層：倒角霧銀古金段差環（含 T / R 復古鎖點微標） */}
                          <span
                            aria-hidden="true"
                            className="relative w-[66px] h-[66px] rounded-full flex items-center justify-center pointer-events-none"
                            style={{
                              background:
                                'linear-gradient(145deg, #F3E2BA 0%, #B89658 46%, #5E4620 100%)',
                              boxShadow:
                                '0 2px 5px rgba(0,0,0,0.75), inset 0 1px 1px rgba(255,250,236,0.75)',
                            }}
                          >
                            {/* 深邃機械下壓導槽 */}
                            <span
                              className="w-[57px] h-[57px] rounded-full bg-gradient-to-b from-[#110E0B] via-[#1B1612] to-[#0B0907] flex items-center justify-center shadow-[inset_0_4px_8px_rgba(0,0,0,0.95)]"
                            >
                              {/* 第三層：可下壓實心黃銅內凹精車快門鈕（半按對焦／全按落門） */}
                              <span
                                className={`relative w-[49px] h-[49px] rounded-full flex items-center justify-center transition-all duration-150 ${
                                  shutterPhase !== 'idle'
                                    ? 'scale-[0.93] translate-y-[1.5px]'
                                    : 'group-hover:brightness-105 group-active:scale-[0.91] group-active:translate-y-[2.5px]'
                                }`}
                                style={{
                                  background:
                                    'radial-gradient(circle at 34% 28%, #FAF0D3 0%, #DFC083 34%, #B38D4B 68%, #6D5122 100%)',
                                  boxShadow:
                                    'inset 0 2px 4px rgba(255,251,240,0.72), inset 0 -3px 6px rgba(52,36,12,0.78), 0 4px 8px rgba(0,0,0,0.75)',
                                }}
                              >
                                {/* 精密車床同心微溝紋 */}
                                <span className="absolute inset-[3.5px] rounded-full border border-[#6E5122]/40" />
                                <span className="absolute inset-[7px] rounded-full border border-[#FFF6DF]/55" />
                                {/* 經典典藏玫瑰漆釉細溝環（呼應第六版玫瑰色與復古工藝） */}
                                <span className="absolute inset-[10.5px] rounded-full border-[1.5px] border-[#8E2640]/80 shadow-[0_0_2px_rgba(255,244,214,0.35)]" />
                                {/* 中央柔霧鎏金內凹飾面（溫潤香檳金質感，無深黑孔洞） */}
                                <span
                                  className="relative w-[17px] h-[17px] rounded-full flex items-center justify-center border border-[#FFF7E2]/65"
                                  style={{
                                    background:
                                      'radial-gradient(circle at 38% 32%, #FFFBF0 0%, #F1D9A6 52%, #C9A25B 100%)',
                                    boxShadow:
                                      'inset 0 1px 2px rgba(255,255,255,0.8), inset 0 -1.5px 2.5px rgba(122,88,32,0.5), 0 1px 2px rgba(74,50,16,0.35)',
                                  }}
                                >
                                  <span className="w-[7px] h-[7px] rounded-full border border-[#A88240]/45 bg-[#FDF4DC]/75" />
                                </span>
                              </span>
                            </span>
                          </span>
                        </button>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-wrap items-center justify-between gap-3 bg-[#161311] border border-[#F4EFE4]/15 px-4 py-3">
                    <p className="text-xs text-[#D8CFC1] leading-relaxed font-serif-tc flex-1 min-w-[160px]">
                      {comparePos <= 5
                        ? `已顯影今日「${activeExhibit.title}」；向右拉動左方黃銅滾輪可浮現黑白舊影。`
                        : `左右拉動滾輪，細看「${activeExhibit.title}」在時代流轉中的變與不變。`}
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.playLensFocusClick();
                        setViewMode('viewfinder');
                      }}
                      className="px-3.5 py-2 text-xs font-serif-tc border border-[#F4EFE4]/30 text-[#E6DEC8] hover:border-[#F4EFE4]/65 cursor-pointer inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      回到舊影取景重拍
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </section>

      {/* 策展人牆面筆記 */}
      <section className="xuan-paper archive-frame p-5 sm:p-7 space-y-3 bg-[#FAF6EE]/95 border border-[#3C3530]/22">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <p className="text-[11px] tracking-[0.26em] text-[#922D48] font-serif-tc font-semibold">
            展間策展筆記 · {activeExhibit.volLabel}
          </p>
          <span className="text-xs text-[#6B6258] font-serif-tc">
            {isCurrentCaptured ? '本卷已完成今昔定格' : '點擊上方觀景窗編號或快門探索'}
          </span>
        </div>
        <h4 className="font-serif-tc text-xl font-bold text-[#241F1C]">
          {activeExhibit.title}：{activeExhibit.subtitle}
        </h4>
        <p className="text-sm text-[#3F3731] leading-relaxed font-serif-tc">
          {activeExhibit.curatorialEssay}
        </p>
      </section>

      {/* 影像館典藏紀念選物：實體金屬質感 35mm 底片鑰匙圈（可手拉底片檢視鄧南光經典老照片）與第六版套印 */}
      <section className="xuan-paper archive-frame bg-[#F7F2E7] border border-[#3C3530]/28 overflow-hidden">
        {/* 典藏品展覽台：美術館選物展櫃 × 可直接拉選 35mm 銀鹽底片 */}
        <div className="relative p-5 sm:p-7 bg-[radial-gradient(ellipse_at_top,#FBF8F1_0%,#EFE7D8_74%,#E4D8C5_100%)] border-b border-[#3C3530]/18 space-y-6">
          {/* 四角極細典藏圖錄定位角標 */}
          <span aria-hidden="true" className="absolute top-3 left-3 w-3 h-3 border-t border-l border-[#7A654A]/45" />
          <span aria-hidden="true" className="absolute top-3 right-3 w-3 h-3 border-t border-r border-[#7A654A]/45" />
          <span aria-hidden="true" className="absolute bottom-3 left-3 w-3 h-3 border-b border-l border-[#7A654A]/45" />
          <span aria-hidden="true" className="absolute bottom-3 right-3 w-3 h-3 border-b border-r border-[#7A654A]/45" />

          {/* 選物館藏眉標與手拉提示 */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
              <span className="font-serif-tc text-[11px] font-bold tracking-[0.26em] text-[#922D48]">
                鄧南光影像紀念館・典藏紀念選物
              </span>
              <span aria-hidden="true" className="text-[#8E7A60]/45 hidden sm:inline">｜</span>
              <span className="font-mono text-[10px] tracking-[0.18em] text-[#6F604E]">
                MUSEUM ARCHIVE · 35MM ROLL NO. 06-135
              </span>
            </div>

            <div className="flex items-center gap-2 text-[11px] font-serif-tc text-[#5F5040]">
              <GripHorizontal className="w-3.5 h-3.5 text-[#922D48]" />
              <span>直接左右拖曳拉出底片，點選片格檢視老照片</span>
            </div>
          </div>

          {/* 擬真典藏手作 35mm 古銅金屬底片筒＋迷你復古相機銅墜＋植鞣革吊牌 × 可直接拖曳拉選之銀鹽底片條 */}
          <div className="relative py-4 sm:py-6 flex flex-col items-center">
            {/* 美術館展台柔和桌面底影 */}
            <div
              aria-hidden="true"
              className="absolute bottom-6 sm:bottom-9 left-1/2 -translate-x-1/2 w-[84%] max-w-[600px] h-7 rounded-full bg-[#3A2B1D]/18 blur-xl pointer-events-none"
            />

            <div className="relative w-full max-w-[700px] flex items-center justify-center -translate-x-3 sm:-translate-x-5">
              {/* 左側：霧黑金屬 35mm 底片殼＋精緻小牛皮扣環＋迷你復古相機金屬吊飾 */}
              <div className="relative z-20 shrink-0 select-none pointer-events-none">
                <img
                  src={ASSETS.dengFilmCanisterCutout}
                  alt="鄧南光影像紀念館典藏霧黑金屬 35mm 底片殼、精巧小牛皮扣環與迷你復古旁軸相機金屬吊飾鑰匙圈"
                  referrerPolicy="no-referrer"
                  draggable={false}
                  className="h-[128px] sm:h-[206px] w-auto object-contain drop-shadow-[0_14px_20px_rgba(32,22,14,0.32)]"
                />
              </div>

              {/* 右側：從防漏光黑色絨布槽口精準拉出的 35mm 半透明銀鹽醋酸底片條（直接手拉拖曳拉出） */}
              <div
                onPointerDown={handleFilmPointerDown}
                onPointerMove={handleFilmPointerMove}
                onPointerUp={handleFilmPointerUp}
                onPointerCancel={handleFilmPointerUp}
                role="region"
                aria-label="直接向右拖曳拉出 35mm 鄧南光老照片底片條"
                className={`relative z-10 -ml-4 sm:-ml-7 mt-6 sm:mt-10 flex-1 min-w-0 max-w-[440px] overflow-hidden py-2 sm:py-2.5 pr-1 select-none touch-none ${
                  isDraggingFilm ? 'cursor-grabbing' : 'cursor-grab'
                }`}
              >
                <div
                  className={`flex items-center will-change-transform ${
                    isDraggingFilm ? '' : 'transition-transform duration-500 ease-out'
                  }`}
                  style={{
                    transform: `translateX(-${Math.max(0, 100 - filmPullPct) * 0.74}%)`,
                  }}
                >
                  {/* 35mm 醋酸纖維半透明暗褐片基（含擬真乳劑光澤與暗槽漸層陰影） */}
                  <div className="relative shrink-0 bg-gradient-to-b from-[#17110C] via-[#261C14] to-[#120D09] border-y border-[#654E37]/80 py-1 sm:py-1.5 pl-3 sm:pl-4 pr-1.5 sm:pr-2 shadow-[10px_16px_26px_-6px_rgba(24,18,12,0.58),inset_0_1px_0_rgba(255,236,196,0.16),inset_0_-1px_0_rgba(255,236,196,0.08)]">
                    {/* 從底片殼絨布槽口拉出的細緻立體陰影 */}
                    <div
                      aria-hidden="true"
                      className="absolute inset-y-0 left-0 w-4 sm:w-6 bg-gradient-to-r from-[#090705]/90 via-[#090705]/35 to-transparent pointer-events-none z-10"
                    />
                    {/* 醋酸膠片實物斜向反光膜 */}
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 bg-gradient-to-tr from-transparent via-[#FFF0CC]/[0.09] to-transparent pointer-events-none"
                    />

                    {/* 上緣精密齒孔與膠捲金色微印刷邊碼 */}
                    <div
                      aria-hidden="true"
                      className="flex items-center justify-between gap-1.5 sm:gap-2 mb-1 px-0.5"
                    >
                      <span className="font-mono text-[5.5px] sm:text-[7px] text-[#E6C782] tracking-widest">
                        ▲ 01A
                      </span>
                      <div className="flex items-center gap-1 sm:gap-2">
                        {Array.from({ length: 10 }).map((_, idx) => (
                          <span
                            key={`top-perf-${idx}`}
                            className="w-1.5 h-1 sm:w-2.5 sm:h-[7px] rounded-[1.5px] bg-[#EFE7D8]/95 shadow-[inset_0_1px_1.5px_rgba(0,0,0,0.52)]"
                          />
                        ))}
                      </div>
                      <span className="font-mono text-[5.5px] sm:text-[7px] text-[#E6C782] tracking-widest">
                        DENG 400TX
                      </span>
                    </div>

                    {/* 4 格鄧南光風格經典老照片底片格 */}
                    <div className="flex items-center gap-1 sm:gap-2">
                      {DENG_ARCHIVE_ROLL.map((frame) => {
                        const isSelected = frame.id === activeRollFrame.id;
                        return (
                          <button
                            key={frame.id}
                            type="button"
                            onClick={() => handleSelectRollFrame(frame.id)}
                            className={`group relative w-[43px] h-[34px] sm:w-[82px] sm:h-[62px] shrink-0 overflow-hidden bg-[#0B0907] border transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E8C882] ${
                              isSelected
                                ? 'border-[#E8C882] ring-2 ring-[#E8C882]/55 shadow-[0_0_16px_rgba(232,200,130,0.45)]'
                                : 'border-[#4D3D2E] hover:border-[#C8A76B]'
                            }`}
                            aria-label={`檢視底片 ${frame.frameNo}：${frame.title}`}
                          >
                            <img
                              src={frame.image}
                              alt={`${frame.title}（${frame.year}）`}
                              referrerPolicy="no-referrer"
                              draggable={false}
                              className={`w-full h-full object-cover transition-transform duration-300 group-hover:scale-105 ${
                                isSelected
                                  ? 'sepia-[.16] contrast-[1.08] brightness-105'
                                  : 'grayscale sepia-[.12] contrast-115 brightness-90 opacity-85 group-hover:opacity-100'
                              }`}
                            />
                            <span
                              aria-hidden="true"
                              className="absolute inset-0 bg-gradient-to-tr from-[#1F150E]/30 via-transparent to-[#FFF4DC]/16 pointer-events-none"
                            />
                            <span className="hidden sm:inline-block absolute top-0.5 left-0.5 px-1 bg-[#140F0C]/75 font-mono text-[7.5px] text-[#E8C882] leading-tight">
                              {frame.frameNo}
                            </span>
                            <span className="absolute bottom-0 inset-x-0 bg-[#140F0C]/82 px-0.5 py-0.5 text-[6.5px] sm:text-[8.5px] font-serif-tc text-[#F6E9CE] tracking-wider text-center truncate">
                              {frame.title}
                            </span>
                          </button>
                        );
                      })}
                    </div>

                    {/* 下緣精密齒孔與銀鹽典藏印記 */}
                    <div
                      aria-hidden="true"
                      className="flex items-center justify-between gap-1.5 sm:gap-2 mt-1 px-0.5"
                    >
                      <span className="font-mono text-[5.5px] sm:text-[7px] text-[#D7B26E] tracking-wider">
                        BEIPU 135 · SILVER GELATIN
                      </span>
                      <div className="flex items-center gap-1 sm:gap-2">
                        {Array.from({ length: 10 }).map((_, idx) => (
                          <span
                            key={`bot-perf-${idx}`}
                            className="w-1.5 h-1 sm:w-2.5 sm:h-[7px] rounded-[1.5px] bg-[#EFE7D8]/95 shadow-[inset_0_1px_1.5px_rgba(0,0,0,0.52)]"
                          />
                        ))}
                      </div>
                      <span className="font-mono text-[5.5px] sm:text-[7px] text-[#D7B26E] tracking-widest">
                        04A ▲
                      </span>
                    </div>
                  </div>

                  {/* 經典 35mm 弧形膠捲片頭拉舌（附精工古銅雙環雞眼拉孔） */}
                  <div
                    aria-hidden="true"
                    className="relative w-5 sm:w-9 h-[58px] sm:h-[102px] shrink-0"
                  >
                    <svg
                      viewBox="0 0 38 102"
                      className="w-full h-full drop-shadow-[6px_10px_14px_rgba(24,18,12,0.42)]"
                      fill="none"
                    >
                      <defs>
                        <linearGradient id="filmTongueBase" x1="0" y1="0" x2="1" y2="1">
                          <stop offset="0%" stopColor="#2A2017" />
                          <stop offset="55%" stopColor="#1A130E" />
                          <stop offset="100%" stopColor="#120D09" />
                        </linearGradient>
                        <linearGradient id="filmTongueBrass" x1="0" y1="0" x2="1" y2="1">
                          <stop offset="0%" stopColor="#F5DFA9" />
                          <stop offset="45%" stopColor="#C29650" />
                          <stop offset="100%" stopColor="#6B4D1E" />
                        </linearGradient>
                      </defs>
                      <path
                        d="M0 1 H13 C23 1 28 10 31 26 L35 47 C37 57 32 69 25 75 C19 80 17 90 11 101 H0 Z"
                        fill="url(#filmTongueBase)"
                        stroke="#654E37"
                        strokeWidth="1.2"
                      />
                      <circle
                        cx="16"
                        cy="51"
                        r="6.2"
                        fill="#EFE7D8"
                        stroke="url(#filmTongueBrass)"
                        strokeWidth="2.8"
                      />
                      <circle
                        cx="16"
                        cy="51"
                        r="4.4"
                        fill="none"
                        stroke="#573D18"
                        strokeWidth="0.8"
                      />
                    </svg>
                  </div>

                  {/* 未完全拉出時，於片頭拉舌右側浮現細緻直覺引導（手拉展開後自動隱去） */}
                  {filmPullPct < 60 && (
                    <span className="ml-2.5 shrink-0 font-serif-tc text-[11px] font-bold tracking-[0.14em] text-[#7D3225] bg-[#FAF4E6]/90 border border-[#7D3225]/35 px-2 py-1 shadow-xs animate-pulse pointer-events-none whitespace-nowrap">
                      按住向右拉出底片 →
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* 暗房檢片燈箱（Light Table）：即時放大鑑賞鑰匙圈上所選的鄧南光經典老照片 */}
          <div className="bg-[#181412] border border-[#3C322A] p-4 sm:p-5 text-[#F5EFE4] shadow-[0_14px_30px_-12px_rgba(20,15,12,0.55)]">
            <div className="grid grid-cols-1 sm:grid-cols-[200px_1fr] md:grid-cols-[230px_1fr] gap-4 sm:gap-5 items-center">
              {/* 銀鹽相紙白邊放大印樣 */}
              <div className="bg-[#FAF5EB] p-2 shadow-md">
                <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#100D0B]">
                  <img
                    src={activeRollFrame.image}
                    alt={`${activeRollFrame.title} 銀鹽老照片`}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover sepia-[.1] contrast-[1.04]"
                  />
                  <span className="absolute bottom-1.5 right-1.5 px-1.5 py-0.5 bg-[#16120F]/78 font-mono text-[10px] text-[#E6C786]">
                    {activeRollFrame.frameNo} · {activeRollFrame.year}
                  </span>
                </div>
              </div>

              {/* 檢片燈箱解說與快速撥片切換 */}
              <div className="space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono text-[10px] tracking-[0.2em] text-[#D7BA83]">
                    LIGHT TABLE · FRAME {activeRollFrame.frameNo} / 04A
                  </span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.playPageTurn();
                        const prevIdx =
                          (activeRollIndex - 1 + DENG_ARCHIVE_ROLL.length) %
                          DENG_ARCHIVE_ROLL.length;
                        setSelectedRollId(DENG_ARCHIVE_ROLL[prevIdx].id);
                        setFilmPullPct(100);
                      }}
                      aria-label="檢視上一格底片"
                      className="w-7 h-7 border border-[#F4EFE4]/25 hover:border-[#DFBE7B] text-[#E7DEC9] flex items-center justify-center cursor-pointer transition-colors"
                    >
                      <ChevronLeft className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.playPageTurn();
                        const nextIdx =
                          (activeRollIndex + 1) % DENG_ARCHIVE_ROLL.length;
                        setSelectedRollId(DENG_ARCHIVE_ROLL[nextIdx].id);
                        setFilmPullPct(100);
                      }}
                      aria-label="檢視下一格底片"
                      className="w-7 h-7 border border-[#F4EFE4]/25 hover:border-[#DFBE7B] text-[#E7DEC9] flex items-center justify-center cursor-pointer transition-colors"
                    >
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <div>
                  <h5 className="font-serif-tc font-bold text-base sm:text-lg text-[#FFFDF8] tracking-wider">
                    《{activeRollFrame.title}》
                  </h5>
                  <p className="text-[11px] font-mono text-[#B7AB9C] mt-0.5">
                    {activeRollFrame.year} · {activeRollFrame.location} · {activeRollFrame.cameraSpec}
                  </p>
                </div>

                <p className="font-serif-tc text-xs sm:text-sm text-[#DDD3C3] leading-relaxed">
                  {activeRollFrame.note}
                </p>

                <div className="flex flex-wrap items-center gap-1.5 pt-1">
                  {DENG_ARCHIVE_ROLL.map((frame) => {
                    const active = frame.id === activeRollFrame.id;
                    return (
                      <button
                        key={`chip-${frame.id}`}
                        type="button"
                        onClick={() => {
                          soundEngine.playPageTurn();
                          setSelectedRollId(frame.id);
                          setFilmPullPct(100);
                        }}
                        className={`px-2.5 py-1 text-[11px] font-serif-tc border transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#E5C98E] text-[#191512] border-[#E5C98E] font-bold'
                            : 'border-[#F4EFE4]/20 text-[#CFC5B6] hover:border-[#F4EFE4]/50'
                        }`}
                      >
                        {frame.frameNo} {frame.title}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* 底部典藏說明與第六版「玫瑰色」落印區 */}
        <div className="p-5 sm:p-6 bg-[#FAF6EE] flex flex-col md:flex-row items-center justify-between gap-5">
          <div className="space-y-1.5 text-center md:text-left">
            <div className="flex flex-wrap items-baseline justify-center md:justify-start gap-2">
              <h4 className="font-serif-tc font-bold text-lg text-[#241F1C] tracking-wider">
                復古底片造型鑰匙圈
              </h4>
              <span className="text-[11px] font-serif-tc text-[#922D48] tracking-[0.18em]">
                古銅滾花底片殼 · 復古黃銅相機墜飾 · BEIPU 135 植鞣革吊牌 · 手拉鄧南光老照片膠捲
              </span>
            </div>
            <p className="font-serif-tc text-xs sm:text-sm text-[#4D443C] leading-relaxed">
              「拉出掌心裡的 35mm 銀鹽底片，把北埔雨巷、淡水渡頭與客庄茶園的舊日歲月隨身典藏。」
            </p>
            <p className="text-xs text-[#6B6056]">
              {canStamp
                ? `已定格全部 ${TIME_EXHIBITS.length} 卷北埔今昔光影，點擊右側即可落印最後一枚「玫瑰色」套色印版！`
                : `目前已完成 ${capturedIds.length} / ${TIME_EXHIBITS.length} 卷顯影；請將上方三組北埔今昔影像皆按下快門顯影，即可蓋章完成最終站。`}
            </p>
          </div>

          <div className="flex items-center gap-4 shrink-0">
            <SealStamp
              stationId={6}
              char="影"
              label="第六版・鄧南光影像館"
              unlocked={isCompleted}
              justStamped={justStamped}
              size="sm"
            />
            <button
              type="button"
              disabled={!canStamp}
              onClick={handleFinishStation}
              className={`inline-flex items-center gap-1.5 px-6 py-2.5 font-serif-tc font-bold text-sm tracking-widest transition-colors whitespace-nowrap ${
                canStamp
                  ? 'bg-[#922D48] hover:bg-[#742238] text-[#FAF5E8] cursor-pointer'
                  : 'bg-[#D8D1C2] text-[#786A5B] border border-[#3C3530]/25 cursor-not-allowed'
              }`}
            >
              {canStamp ? (
                <>
                  <CheckCircle2 className="w-4 h-4" />
                  {isCompleted ? '已套印・返回地圖' : '套印完成影像尋寶'}
                </>
              ) : (
                <>
                  <Lock className="w-4 h-4" />
                  顯影 3 卷後解鎖（{capturedIds.length}/{TIME_EXHIBITS.length}）
                </>
              )}
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};
