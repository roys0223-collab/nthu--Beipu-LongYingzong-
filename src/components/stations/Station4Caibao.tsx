import React, { useEffect, useRef, useState } from 'react';
import { CheckCircle2, Flame, Lock, RotateCcw, ThumbsUp, Utensils } from 'lucide-react';
import { ASSETS } from '../../data/assets';
import { HAKKA_RICE_CAKES } from '../../data/gameContent';
import { SealStamp } from '../SealStamp';
import { soundEngine } from '../../utils/sound';

interface Station4CaibaoProps {
  votedRiceCakeId: string | null;
  isCompleted: boolean;
  onVoteRiceCake: (id: string) => void;
  onComplete: () => void;
}

type RiceCakeBaseId = 'white' | 'mugwort' | 'honggui' | 'shuiban';

interface RiceCakeBaseConfig {
  id: RiceCakeBaseId;
  name: string;
  cakeName: string;
  alias: string;
  poeticNote: string;
  doughMain: string;
  doughLight: string;
  doughShade: string;
  doughStroke: string;
  swatchHex: string;
  recommendedFillings: FillingId[];
  shapeActionTitle: string;
  shapeHint: string;
  originStoryTitle: string;
  originStoryBody: string;
}

type FillingId =
  | 'radish'
  | 'mushroom'
  | 'shallot'
  | 'preservedRadish'
  | 'redBean'
  | 'peanut';

interface FillingConfig {
  id: FillingId;
  name: string;
  flavor: string;
  note: string;
  dotColor: string;
}

const RICE_CAKE_BASES: RiceCakeBaseConfig[] = [
  {
    id: 'white',
    name: '經典白米皮',
    cakeName: '白色豬籠粄',
    alias: '客家菜包',
    poeticNote: '糯米與在來米磨漿壓乾成「粄脆」，揉出月白 Q 彈外皮',
    doughMain: '#FFFFFF',
    doughLight: '#FFFFFF',
    doughShade: '#E8E5DF',
    doughStroke: '#7A7065',
    swatchHex: '#FFFFFF',
    recommendedFillings: ['radish', 'mushroom', 'shallot'],
    shapeActionTitle: '捏合豬籠稜線',
    shapeHint: '依序輕點米皮上方 5 處收口點，捏出挺立飽滿的「豬籠」褶紋。',
    originStoryTitle: '豬籠粄的由來：裝載豐收的掌心小豬籠',
    originStoryBody:
      '客家話稱菜包為「豬籠粄」。收口時將米皮捏成中間圓鼓、兩端微尖、上方立起一道細密稜線的模樣，神似早年農村運送小豬的竹編豬籠，承載著五穀豐登、家戶富足的祝福。',
  },
  {
    id: 'mugwort',
    name: '艾草青米皮',
    cakeName: '艾草草仔粿',
    alias: '山野青粄',
    poeticNote: '揉入嫩綠艾草與鼠麴草汁，帶著初春山嵐的清香回甘',
    doughMain: '#5C7B56',
    doughLight: '#7A9972',
    doughShade: '#425E3E',
    doughStroke: '#2A402A',
    swatchHex: '#5C7B56',
    recommendedFillings: ['radish', 'mushroom', 'shallot'],
    shapeActionTitle: '捏合青粄稜線',
    shapeHint: '沿著艾草米皮上方 5 處收口點細細捏合，鎖住山野青草與鹹香內餡。',
    originStoryTitle: '青草入米：山城歲時的草木清香',
    originStoryBody:
      '客家人順應節氣採摘山野艾草與鼠麴草，焯水切細揉入米糰，不只添上一抹溫潤的青磁綠意，也將清氣與草木香氣留進年節與清明祭祖的米食記憶裡。',
  },
  {
    id: 'honggui',
    name: '喜慶紅麴皮',
    cakeName: '客家紅龜粄',
    alias: '紅粄・福龜',
    poeticNote: '天然紅麴染成溫潤硃紅，壓印龜甲紋寄託長壽吉慶',
    doughMain: '#B94A3B',
    doughLight: '#D36B5C',
    doughShade: '#8C3124',
    doughStroke: '#662016',
    swatchHex: '#B94A3B',
    recommendedFillings: ['redBean', 'peanut'],
    shapeActionTitle: '按壓木雕龜印',
    shapeHint: '點擊或按壓紅麴米糰 3 次，以古早木雕印模壓出清晰的龜甲吉祥紋。',
    originStoryTitle: '紅粄龜印：新生、壽誕與節慶的祝福',
    originStoryBody:
      '紅龜粄在客家又稱「紅粄」，以紅麴取喜氣、以木雕龜甲模印象徵長壽安康。舉凡新丁滿月、大壽祭祖或拜天公，一盤紅潤飽滿的紅粄總是最溫暖的人情心意。',
  },
  {
    id: 'shuiban',
    name: '古早米漿碗',
    cakeName: '傳統客家水粄',
    alias: '碗粿・菜脯粄',
    poeticNote: '純在來米磨成雪白米漿，入青花瓷碗炊出滑嫩酒窩',
    doughMain: '#F5EFE2',
    doughLight: '#FFFCF5',
    doughShade: '#DED2BD',
    doughStroke: '#6C5D4B',
    swatchHex: '#4F746B',
    recommendedFillings: ['preservedRadish', 'shallot', 'mushroom'],
    shapeActionTitle: '戳破米漿氣泡',
    shapeHint: '點擊青花瓷碗米漿表面的 5 顆氣泡將其戳破，讓米漿炊熟後在碗心自然凝出滑嫩小酒窩。',
    originStoryTitle: '水粄與竹片匙：老街清晨的樸實滋味',
    originStoryBody:
      '客家「水粄」以純在來米漿蒸熟，蒸透時碗中央會微微凹陷，正好盛住鹹香炒菜脯、豆干丁與蒜蓉油蔥。早年常以削薄的竹片沿碗緣劃開品嚐，米香醇厚而清爽。',
  },
];

const FILLING_OPTIONS: FillingConfig[] = [
  {
    id: 'radish',
    name: '曬乾蘿蔔絲',
    flavor: '鹹香爽脆',
    note: '北埔日曬蘿蔔絲慢火炒香，菜包靈魂內餡',
    dotColor: '#D4A564',
  },
  {
    id: 'mushroom',
    name: '埔里香菇丁',
    flavor: '溫潤菌香',
    note: '乾香菇泡發切丁爆香，增添層次厚韻',
    dotColor: '#5B3B28',
  },
  {
    id: 'shallot',
    name: '手炸紅蔥頭',
    flavor: '客家油蔥',
    note: '紅蔥頭小火煸至金黃酥香，客家菜的靈魂',
    dotColor: '#A6562E',
  },
  {
    id: 'preservedRadish',
    name: '老菜脯豆干',
    flavor: '古早鹹香',
    note: '陳年菜脯配五香豆干丁，水粄經典絕配',
    dotColor: '#7A4B2A',
  },
  {
    id: 'redBean',
    name: '慢熬紅豆泥',
    flavor: '綿密清甜',
    note: '細火熬煮的烏紅豆沙，紅龜粄傳統甜餡',
    dotColor: '#6D2C2B',
  },
  {
    id: 'peanut',
    name: '焙香花生芝麻',
    flavor: '堅果暖甜',
    note: '烘焙花生碎拌黑芝麻與二砂，甜潤不膩',
    dotColor: '#B88446',
  },
];

interface HakkaSticker {
  id: string;
  title: string;
  hakkaTerm: string;
  sub: string;
  seal: string;
  image: string;
  tiltClass: string;
  category: string;
  cultureNote: string;
  pairingHint: string;
}

const HAKKA_CULTURE_STICKERS: HakkaSticker[] = [
  {
    id: 'caibao-white',
    title: '豬籠粄',
    hakkaTerm: '客家菜包',
    sub: '柚葉承托的掌心米香',
    seal: '香',
    image: ASSETS.stickerCaibao,
    tiltClass: '-rotate-1',
    category: '歲時米食',
    cultureNote:
      '客家人惜米愛物，將糯米與在來米磨漿製皮、包入蘿蔔絲與油蔥捏成竹籠狀，以青翠柚葉墊底蒸熟，是北埔老街最溫柔的日常滋味。',
    pairingHint: '推薦搭配：剛沖好的熱北埔擂茶或東方美人茶。',
  },
  {
    id: 'hongguiban',
    title: '紅龜粄',
    hakkaTerm: '紅粄・福龜',
    sub: '龜甲印紋的節慶祝願',
    seal: '福',
    image: ASSETS.stickerHongguiban,
    tiltClass: 'rotate-1',
    category: '喜慶祈福',
    cultureNote:
      '紅潤色澤象徵吉慶，細緻的木模龜甲紋代表長壽安康。每逢喜事、祭典或新丁滿月，家家戶戶炊起紅粄分送鄰里，傳遞濃厚的客庄人情。',
    pairingHint: '推薦品嚐：微溫時外皮柔糯、紅豆甜餡最為香醇。',
  },
  {
    id: 'shuiban',
    title: '傳統水粄',
    hakkaTerm: '碗粿・水粄',
    sub: '青花瓷碗裡的古早醇味',
    seal: '醇',
    image: ASSETS.stickerShuiban,
    tiltClass: '-rotate-1',
    category: '清晨早點',
    cultureNote:
      '以純在來米漿慢炊成形，凝出雪白滑嫩的碗心小酒窩，鋪滿爆香老菜脯、豆干丁與翠綠蔥花，是老一輩客庄人記憶裡樸實卻滿足的早餐。',
    pairingHint: '傳統吃法：佐一匙蒜蓉醬油，以小竹匙沿碗緣舀起。',
  },
  {
    id: 'persimmon',
    title: '北埔石柿餅',
    hakkaTerm: '九降風柿餅',
    sub: '秋風竹篩上的琥珀甜香',
    seal: '秋',
    image: ASSETS.stickerPersimmon,
    tiltClass: 'rotate-1',
    category: '風土曬製',
    cultureNote:
      '每年秋季新竹吹起乾燥涼爽的「九降風」，正是北埔曬製石柿餅的黃金時節。歷經削皮、日曬、炭烤與手工輕壓，凝結出霜白溫潤的天然蜜甜。',
    pairingHint: '時令風景：秋日走訪北埔聚落，曬柿場滿片金澄最為迷人。',
  },
  {
    id: 'xiaochao',
    title: '客家小炒',
    hakkaTerm: '炒肉・四炆四炒',
    sub: '惜物入菜的鹹香鑊氣',
    seal: '鑊',
    image: ASSETS.stickerStirfry,
    tiltClass: '-rotate-1',
    category: '辦桌經典',
    cultureNote:
      '源自祭祀後將三牲五花肉、乾魷魚與豆干切條同炒的惜食智慧，起鍋前灑入青蔥、芹菜與紅辣椒大火熗鍋，展現客家「鹹、香、肥」的下飯工藝。',
    pairingHint: '文化脈絡：與薑絲大腸、梅干扣肉並列經典客家「四炆四炒」。',
  },
  {
    id: 'ciba',
    title: '客家麻糬',
    hakkaTerm: '客語稱「粢粑」',
    sub: '沾滿花生芝麻的團圓軟糯',
    seal: '圓',
    image: ASSETS.stickerMochi,
    tiltClass: 'rotate-1',
    category: '款待點心',
    cultureNote:
      '客家麻糬在客語中稱為「粢粑」。早年客庄喜慶、新居落成或遠客來訪，總會端出一大盤熱騰騰的白麻糬，賓客以竹筷夾斷沾裹現磨花生糖粉與黑芝麻，愈黏愈顯情誼綿長。',
    pairingHint: '客庄禮俗：吃客家麻糬象徵「黏錢」與「團圓和氣」。',
  },
];

const PINCH_POINTS = [
  { x: 84, y: 154, label: '一' },
  { x: 109, y: 131, label: '二' },
  { x: 137, y: 113, label: '三' },
  { x: 166, y: 104, label: '四' },
  { x: 195, y: 111, label: '五' },
];

const SHUIBAN_BUBBLES = [
  { id: 0, x: 96, y: 114, r: 11.5 },
  { id: 1, x: 142, y: 94, r: 12 },
  { id: 2, x: 184, y: 116, r: 11 },
  { id: 3, x: 116, y: 138, r: 11 },
  { id: 4, x: 164, y: 136, r: 11.5 },
];

export const Station4Caibao: React.FC<Station4CaibaoProps> = ({
  votedRiceCakeId,
  isCompleted,
  onVoteRiceCake,
  onComplete,
}) => {
  // 選定的客家米皮／米漿基底
  const [baseId, setBaseId] = useState<RiceCakeBaseId>('white');
  // 0: 實際揉捏/調漿, 1: 自選餡料, 2: 親手捏塑/壓模/震平, 3: 墊葉入籠蒸熟, 4: 掀蓋出爐完成
  const [stage, setStage] = useState<number>(0);

  // 步驟 0：實際揉捏進度 (0-100)、即時按壓位置、米漿連續旋轉角度與手粉微塵回饋
  const [kneadProgress, setKneadProgress] = useState<number>(0);
  const [kneadPulse, setKneadPulse] = useState<number>(0);
  const [stirAngle, setStirAngle] = useState<number>(0); // 連續累積角度（度），供水粄米漿漩渦與竹匙畫圓旋轉
  const [kneadSpot, setKneadSpot] = useState<{ x: number; y: number }>({ x: 140, y: 144 });
  const [flourBurstKey, setFlourBurstKey] = useState<number>(0);
  const isKneadingRef = useRef<boolean>(false);
  const lastPointerRef = useRef<{ x: number; y: number } | null>(null);
  const lastStirRadRef = useRef<number | null>(null);
  const canvasBoxRef = useRef<HTMLDivElement | null>(null);
  const lastSoundRef = useRef<number>(0);
  const autoAdvanceTimerRef = useRef<number | null>(null);

  // 步驟 1：自選餡料清單（預設空白，由旅人親手點選加入）
  const [selectedFillings, setSelectedFillings] = useState<FillingId[]>([]);

  // 步驟 2：親手塑形進度
  const [pinchedNodes, setPinchedNodes] = useState<number[]>([]);
  const [moldPresses, setMoldPresses] = useState<number>(0);
  const [poppedBubbles, setPoppedBubbles] = useState<number[]>([]);
  const [lastPoppedBubble, setLastPoppedBubble] = useState<{
    x: number;
    y: number;
    key: number;
  } | null>(null);
  const [isPressingMold, setIsPressingMold] = useState<boolean>(false);

  // 步驟 3：先墊竹葉 → 再拿出竹蒸籠 → 蓋蓋文火蒸熟
  const [steamState, setSteamState] = useState<
    'need_leaf' | 'leaf_placed' | 'in_steamer' | 'steaming' | 'ready'
  >('need_leaf');
  const [steamProgress, setSteamProgress] = useState<number>(0);

  // 貼紙簿翻面狀態（各米食介紹直接印於每張貼紙背面） & 蓋章動畫
  const [flippedStickerIds, setFlippedStickerIds] = useState<string[]>([]);
  const [justStamped, setJustStamped] = useState<boolean>(false);

  const activeBase =
    RICE_CAKE_BASES.find((b) => b.id === baseId) || RICE_CAKE_BASES[0];

  const toggleStickerFlip = (id: string) => {
    soundEngine.playCardFlip();
    setFlippedStickerIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const allStickersFlipped =
    flippedStickerIds.length === HAKKA_CULTURE_STICKERS.length;

  const handleToggleAllStickers = () => {
    soundEngine.playCardFlip();
    setFlippedStickerIds(
      allStickersFlipped ? [] : HAKKA_CULTURE_STICKERS.map((s) => s.id)
    );
  };

  const isMoldBased = baseId === 'honggui' || baseId === 'shuiban';
  // 水粄先戳破米漿氣泡（工序 1）再放餡料（工序 2）；其餘米食為先放餡料（工序 1）再捏塑壓模（工序 2）
  const isFillingStage = baseId === 'shuiban' ? stage === 2 : stage === 1;
  const isShapeStage = baseId === 'shuiban' ? stage === 1 : stage === 2;
  const shapeCompleted =
    baseId === 'honggui'
      ? moldPresses >= 3
      : baseId === 'shuiban'
        ? poppedBubbles.length >= SHUIBAN_BUBBLES.length
        : pinchedNodes.length >= PINCH_POINTS.length;

  // 蒸籠計時器：文火慢蒸動畫與規律蒸氣嘶嘶聲
  useEffect(() => {
    if (stage !== 3 || steamState !== 'steaming') return;
    let tickCount = 0;
    const timer = window.setInterval(() => {
      tickCount += 1;
      if (tickCount % 7 === 1) {
        soundEngine.playSteamHiss();
      }
      setSteamProgress((prev) => {
        const next = Math.min(100, prev + 3.4);
        if (next >= 100 && prev < 100) {
          setSteamState('ready');
          soundEngine.playUnlockChime();
        }
        return next;
      });
    }, 110);
    return () => window.clearInterval(timer);
  }, [stage, steamState]);

  // 步驟自動銜接：每道工序完成後直接切入下一步，無須再點擊切換按鈕
  const clearAutoAdvanceTimer = () => {
    if (autoAdvanceTimerRef.current !== null) {
      window.clearTimeout(autoAdvanceTimerRef.current);
      autoAdvanceTimerRef.current = null;
    }
  };

  useEffect(() => {
    return () => clearAutoAdvanceTimer();
  }, []);

  // 工序 0 完成（揉捏／調漿達 100%）→ 自動切入工序 1 自選配料
  useEffect(() => {
    if (stage !== 0 || kneadProgress < 100) return;
    clearAutoAdvanceTimer();
    autoAdvanceTimerRef.current = window.setTimeout(() => {
      soundEngine.playPageTurn();
      setStage(1);
    }, 520);
    return () => clearAutoAdvanceTimer();
  }, [stage, kneadProgress]);

  // 塑形／去泡完成後自動切入下一道工序：
  // - 水粄於工序 1 戳破氣泡 5/5 → 自動切入工序 2 放料
  // - 其餘米食於工序 2 捏褶 5/5 或壓模 3/3 → 自動切入工序 3 墊葉入籠蒸炊
  useEffect(() => {
    if (!isShapeStage || !shapeCompleted) return;
    clearAutoAdvanceTimer();
    autoAdvanceTimerRef.current = window.setTimeout(() => {
      soundEngine.playPageTurn();
      if (baseId === 'shuiban') {
        setStage(2);
      } else {
        setSteamState('need_leaf');
        setStage(3);
      }
    }, 620);
    return () => clearAutoAdvanceTimer();
  }, [isShapeStage, shapeCompleted, baseId]);

  // 工序 3 蒸炊達 100% → 自動掀開竹蒸籠蓋，直接迎出熱氣成品（工序 4）
  useEffect(() => {
    if (stage !== 3 || steamState !== 'ready') return;
    clearAutoAdvanceTimer();
    autoAdvanceTimerRef.current = window.setTimeout(() => {
      soundEngine.playSteamerLidLift();
      setStage(4);
    }, 650);
    return () => clearAutoAdvanceTimer();
  }, [stage, steamState]);

  const resetWorkshop = (nextBase: RiceCakeBaseId = baseId) => {
    clearAutoAdvanceTimer();
    setBaseId(nextBase);
    setStage(0);
    setKneadProgress(0);
    setKneadPulse(0);
    setStirAngle(0);
    lastStirRadRef.current = null;
    setKneadSpot({ x: 140, y: 144 });
    setFlourBurstKey(0);
    setSelectedFillings([]);
    setPinchedNodes([]);
    setMoldPresses(0);
    setPoppedBubbles([]);
    setLastPoppedBubble(null);
    setSteamState('need_leaf');
    setSteamProgress(0);
  };

  const handleSelectBase = (nextBase: RiceCakeBaseId) => {
    if (nextBase === baseId) return;
    soundEngine.playPageTurn();
    resetWorkshop(nextBase);
  };

  // 將螢幕座標精準映射至前景竹蒸籠內的 SVG 280x280 座標，讓揉捏指痕與攪拌漣漪貼合游標
  const updateKneadSpotFromPointer = (clientX: number, clientY: number) => {
    const box = canvasBoxRef.current?.getBoundingClientRect();
    if (!box) return;
    const normX = (clientX - box.left) / box.width;
    const normY = (clientY - box.top) / box.height;
    const rawX = ((normX - 0.502) / 0.56 + 0.5) * 280;
    const rawY = ((normY - 0.56) / 0.56 + 0.5) * 280;
    const clampedX = Math.max(105, Math.min(175, rawX));
    const clampedY = Math.max(114, Math.min(174, rawY));
    setKneadSpot({ x: clampedX, y: clampedY });
  };

  // 步驟 0：實際拖曳揉捏或點擊揉壓
  const addKneadEffort = (amount: number, jitterSpot = false) => {
    if (stage !== 0 || kneadProgress >= 100) return;
    setKneadPulse((p) => (p + 1) % 6);
    setFlourBurstKey((k) => k + 1);
    if (jitterSpot) {
      const angles = [0, 1.3, 2.5, 3.8, 5.1, 0.7];
      const ang = angles[kneadPulse % angles.length];
      setKneadSpot({
        x: 140 + Math.cos(ang) * 18,
        y: 144 + Math.sin(ang) * 14,
      });
    }
    const now = Date.now();
    if (now - lastSoundRef.current > 150) {
      if (baseId === 'shuiban') {
        soundEngine.playBatterStir();
      } else {
        soundEngine.playDoughKnead();
      }
      lastSoundRef.current = now;
    }
    setKneadProgress((prev) => {
      const next = Math.min(100, prev + amount);
      if (next >= 100 && prev < 100) {
        soundEngine.playUnlockChime();
      }
      return next;
    });
  };

  // 計算游標相對於站立式青花米漿碗口中心 (normX≈0.502, normY≈0.52) 的極座標弧度
  const getBowlAngleRad = (clientX: number, clientY: number): number | null => {
    const box = canvasBoxRef.current?.getBoundingClientRect();
    if (!box) return null;
    const cx = box.left + box.width * 0.502;
    const cy = box.top + box.height * 0.52;
    return Math.atan2(clientY - cy, clientX - cx);
  };

  const handleDoughPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (stage !== 0 || kneadProgress >= 100) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    isKneadingRef.current = true;
    lastPointerRef.current = { x: e.clientX, y: e.clientY };
    if (baseId === 'shuiban') {
      const rad = getBowlAngleRad(e.clientX, e.clientY);
      lastStirRadRef.current = rad;
      setStirAngle((prev) => prev + 62);
      addKneadEffort(14);
    } else {
      updateKneadSpotFromPointer(e.clientX, e.clientY);
      addKneadEffort(18);
    }
  };

  const handleDoughPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isKneadingRef.current || stage !== 0 || kneadProgress >= 100) return;

    if (baseId === 'shuiban') {
      const rad = getBowlAngleRad(e.clientX, e.clientY);
      if (rad !== null && lastStirRadRef.current !== null) {
        let diff = rad - lastStirRadRef.current;
        if (diff > Math.PI) diff -= 2 * Math.PI;
        if (diff < -Math.PI) diff += 2 * Math.PI;
        const absDiff = Math.abs(diff);
        if (absDiff > 0.035 && absDiff < 1.35) {
          setStirAngle((prev) => prev + (diff * 180) / Math.PI);
          addKneadEffort(absDiff * 7.2);
        }
      }
      lastStirRadRef.current = rad;
      return;
    }

    if (lastPointerRef.current) {
      const dx = e.clientX - lastPointerRef.current.x;
      const dy = e.clientY - lastPointerRef.current.y;
      const dist = Math.hypot(dx, dy);
      if (dist > 14) {
        updateKneadSpotFromPointer(e.clientX, e.clientY);
        addKneadEffort(Math.min(10, dist * 0.22));
        lastPointerRef.current = { x: e.clientX, y: e.clientY };
      }
    }
  };

  const handleDoughPointerUp = () => {
    isKneadingRef.current = false;
    lastPointerRef.current = null;
    lastStirRadRef.current = null;
  };

  // 步驟 1：自選餡料切換（最多 4 種）
  const toggleFilling = (id: FillingId) => {
    soundEngine.playFillingScoop();
    setSelectedFillings((prev) => {
      if (prev.includes(id)) {
        return prev.filter((item) => item !== id);
      }
      if (prev.length >= 4) {
        return [...prev.slice(1), id];
      }
      return [...prev, id];
    });
  };

  // 步驟 2：捏豬籠節點
  const handlePinchNode = (idx: number) => {
    if (pinchedNodes.includes(idx)) return;
    const next = [...pinchedNodes, idx];
    setPinchedNodes(next);
    if (next.length >= PINCH_POINTS.length) {
      soundEngine.playUnlockChime();
    } else {
      soundEngine.playDoughPinch(next.length - 1);
    }
  };

  // 步驟 2：紅龜木模按壓
  const handleMoldPress = () => {
    if (moldPresses >= 3) return;
    setIsPressingMold(true);
    setFlourBurstKey((k) => k + 1);
    window.setTimeout(() => setIsPressingMold(false), 210);
    const next = moldPresses + 1;
    setMoldPresses(next);
    soundEngine.playWoodMoldStamp();
    if (next >= 3) {
      window.setTimeout(() => soundEngine.playUnlockChime(), 160);
    }
  };

  // 步驟 2：水粄逐顆戳破米漿氣泡
  const handlePopBubble = (bubbleId: number) => {
    if (poppedBubbles.includes(bubbleId)) return;
    const bubble = SHUIBAN_BUBBLES.find((b) => b.id === bubbleId);
    const next = [...poppedBubbles, bubbleId];
    setPoppedBubbles(next);
    setIsPressingMold(true);
    window.setTimeout(() => setIsPressingMold(false), 180);
    if (bubble) {
      setLastPoppedBubble({ x: bubble.x, y: bubble.y, key: Date.now() + bubbleId });
    }
    soundEngine.playBubblePop();
    if (next.length >= SHUIBAN_BUBBLES.length) {
      window.setTimeout(() => soundEngine.playUnlockChime(), 160);
    }
  };

  // 步驟 3：開始蒸炊、添柴加火
  const handleStartSteaming = () => {
    soundEngine.playBambooSteamerPlace();
    soundEngine.playFireCrackle();
    setSteamProgress(6);
    setSteamState('steaming');
  };

  const handleStokeFire = () => {
    if (steamState !== 'steaming') return;
    soundEngine.playFireCrackle();
    setSteamProgress((prev) => {
      const next = Math.min(100, prev + 22);
      if (next >= 100 && prev < 100) {
        setSteamState('ready');
        soundEngine.playUnlockChime();
      }
      return next;
    });
  };

  const handleVote = (id: string) => {
    soundEngine.playPageTurn();
    onVoteRiceCake(id);
  };

  const canStamp = isCompleted || stage === 4;

  const handleFinishStation = () => {
    if (!canStamp) {
      soundEngine.playWoodKnockWrong();
      return;
    }
    soundEngine.playStampThud();
    setJustStamped(true);
    onComplete();
  };

  const totalVotes =
    HAKKA_RICE_CAKES.reduce((sum, item) => sum + item.baseVotes, 0) +
    (votedRiceCakeId ? 1 : 0);

  const selectedFillingNames = selectedFillings
    .map((id) => FILLING_OPTIONS.find((f) => f.id === id)?.name)
    .filter(Boolean)
    .join('、');

  const steamTemp = Math.round(58 + steamProgress * 0.42);
  const steamPoemLabel =
    steamProgress < 28
      ? `竈火初燃 · ${steamTemp}°C`
      : steamProgress < 62
        ? `水氣盈籠 · ${steamTemp}°C`
        : steamProgress < 100
          ? `柚葉透香 · ${steamTemp}°C`
          : '米香滿室 · 火候圓滿';

  const doughSquishScale =
    stage === 0 && kneadProgress < 100
      ? kneadPulse % 2 === 1
        ? 'scale(1.06, 0.93) rotate(-1.2deg)'
        : 'scale(0.96, 1.04) rotate(1.1deg)'
      : 'scale(1, 1)';

  const craftStepsMeta =
    baseId === 'shuiban'
      ? [
          { idx: 0, num: '壹', label: '石磨調漿' },
          { idx: 1, num: '貳', label: '戳破氣泡' },
          { idx: 2, num: '參', label: '自選餡料' },
          { idx: 3, num: '肆', label: '入籠蒸炊' },
        ]
      : [
          { idx: 0, num: '壹', label: '揉捏米糰' },
          { idx: 1, num: '貳', label: '自選餡料' },
          { idx: 2, num: '參', label: activeBase.shapeActionTitle.slice(0, 4) },
          { idx: 3, num: '肆', label: '入籠蒸炊' },
        ];

  const rawDoughImg =
    baseId === 'white'
      ? ASSETS.caibaoDoughWhiteRaw
      : baseId === 'mugwort'
        ? ASSETS.caibaoDoughMugwortRaw
        : ASSETS.caibaoDoughHongguiRaw;

  const rawShapedCakeImg =
    baseId === 'white'
      ? ASSETS.caibaoRawShapedWhite
      : baseId === 'mugwort'
        ? ASSETS.caibaoRawShapedMugwort
        : ASSETS.caibaoRawShapedHonggui;

  const finishedCakeImg =
    baseId === 'white'
      ? ASSETS.caibaoSteamedWhiteNoLeaf
      : baseId === 'mugwort'
        ? ASSETS.caibaoSteamedMugwortNoLeaf
        : baseId === 'honggui'
          ? ASSETS.caibaoSteamedHongguiNoLeaf
          : ASSETS.caibaoFinishedShuiban;

  // 蒸炊進行中（蓋上蒸籠蓋、文火慢炊／火候已足）
  const isActivelySteaming =
    stage === 3 && (steamState === 'steaming' || steamState === 'ready');

  // 是否已先墊上竹葉（工序 3：先墊竹葉，再拿出竹蒸籠）
  const hasPlacedLeaf =
    stage === 3 && baseId !== 'shuiban' && steamState !== 'need_leaf';

  // 製作階段（工序 0～2）與剛墊竹葉時皆不放蒸籠，待「放入蒸籠」後才拿出竹蒸籠；水粄出爐上桌時撤除蒸籠
  const showSteamerBase =
    (stage === 3 &&
      (steamState === 'in_steamer' ||
        steamState === 'steaming' ||
        steamState === 'ready')) ||
    (stage === 4 && baseId !== 'shuiban');

  const savorySelectedCount = selectedFillings.filter((id) =>
    ['radish', 'mushroom', 'shallot', 'preservedRadish'].includes(id)
  ).length;
  const sweetSelectedCount = selectedFillings.filter((id) =>
    ['redBean', 'peanut'].includes(id)
  ).length;

  const stageSealCaption =
    stage === 0
      ? baseId === 'shuiban'
        ? '壹 · 案頭調漿'
        : '壹 · 案頭揉糰'
      : stage === 1
        ? baseId === 'shuiban'
          ? '貳 · 戳破氣泡'
          : '貳 · 舀入客餡'
        : stage === 2
          ? baseId === 'shuiban'
            ? '參 · 舀入客餡'
            : baseId === 'honggui'
              ? '參 · 木模壓印'
              : '參 · 捏褶收口'
          : stage === 3
            ? steamState === 'need_leaf'
              ? '肆 · 先墊清香竹葉'
              : steamState === 'leaf_placed'
                ? '肆 · 準備取出竹蒸籠'
                : '肆 · 入籠文火慢炊'
            : '伍 · 蒸熟掀蓋・熱氣出爐';

  // 共用：繪製站立式手繪台灣懷舊水墨青花瓷碗＋隨攪拌進度漸進成形的濃稠立體旋轉在來米漿
  const renderCeladonBowl = (
    showConcaveDimple: boolean,
    ripplePhase = 0,
    swirlAngleDeg = 0,
    swirlScale = 1,
    swirlFormation = 1
  ) => {
    const clampedForm = Math.max(0, Math.min(1, swirlFormation));
    const swirlOpacity =
      clampedForm <= 0.01 ? 0 : Math.min(1, Math.pow(clampedForm, 0.72));
    const calmOpacity = Math.max(0, 1 - clampedForm * 1.15);
    const wakeOpacity =
      clampedForm <= 0.02
        ? 0
        : clampedForm < 0.78
          ? Math.min(0.85, clampedForm * 2.2)
          : Math.max(0, (1 - clampedForm) / 0.22) * 0.85;

    return (
      <g
        filter="url(#softGroundShadow)"
        style={{
          transformOrigin: '140px 141px',
          transform:
            ripplePhase > 0 && isPressingMold ? 'translateY(3px) scale(0.985)' : 'none',
          transition: 'transform 140ms cubic-bezier(0.16, 1, 0.3, 1)',
        }}
      >
        {/* 站立式手繪古早台灣青花瓷碗 */}
        <image
          href={ASSETS.caibaoCeladonBowlEmptyInk}
          x="22"
          y="34"
          width="236"
          height="214"
          preserveAspectRatio="xMidYMid meet"
        />
        {/* 碗口內層：未攪拌前為平靜雪白生米漿液面，隨畫圓攪拌慢慢由碗心旋出立體濃稠漩渦 */}
        <g clipPath="url(#bowlStandingBatterClip)">
          {/* 底層：平靜溫潤的未拌勻生在來米漿液面 */}
          <ellipse
            cx="140"
            cy="118.5"
            rx="91"
            ry="47.5"
            fill="url(#riceBatterSurface)"
          />
          {/* 未攪拌時的平靜液面柔和窗光與散落細微生米粉粒（隨攪拌慢慢旋入融勻淡出） */}
          {calmOpacity > 0.02 && (
            <g
              opacity={calmOpacity}
              style={{ transition: 'opacity 180ms ease-out' }}
            >
              <ellipse
                cx="118"
                cy="104"
                rx="34"
                ry="10.5"
                fill="rgba(255,255,255,0.68)"
                transform="rotate(-9 118 104)"
              />
              <ellipse
                cx="158"
                cy="128"
                rx="22"
                ry="7"
                fill="rgba(255,253,246,0.42)"
                transform="rotate(6 158 128)"
              />
              <g transform="translate(140, 118.5) scale(1, 0.522)">
                <g
                  style={{
                    transform: `rotate(${swirlAngleDeg * 0.35}deg) scale(${1 - clampedForm * 0.25})`,
                    transition: isKneadingRef.current
                      ? 'transform 55ms linear'
                      : 'transform 220ms cubic-bezier(0.16, 1, 0.3, 1)',
                  }}
                >
                  {[
                    [-38, -22, 3.2],
                    [26, -34, 2.6],
                    [44, 14, 3.0],
                    [-24, 36, 2.8],
                    [10, 18, 2.4],
                    [-52, 8, 2.2],
                    [34, -8, 2.1],
                    [-12, -40, 2.5],
                  ].map(([px, py, pr], idx) => (
                    <circle
                      key={idx}
                      cx={px}
                      cy={py}
                      r={pr}
                      fill="#FFFDF8"
                      stroke="rgba(182,166,142,0.34)"
                      strokeWidth="0.7"
                    />
                  ))}
                </g>
              </g>
            </g>
          )}

          {/* 攪拌初期：竹匙劃過平靜米漿率先帶起的柔細旋轉水痕，銜接後續浮現的立體漩渦 */}
          {wakeOpacity > 0.02 && (
            <g
              transform="translate(140, 118.5) scale(1, 0.522)"
              opacity={wakeOpacity}
            >
              <g
                style={{
                  transform: `rotate(${swirlAngleDeg}deg)`,
                  transition: isKneadingRef.current
                    ? 'transform 55ms linear'
                    : 'transform 220ms cubic-bezier(0.16, 1, 0.3, 1)',
                }}
              >
                <path
                  d="M 44 0 A 44 44 0 0 0 -18 -40"
                  fill="none"
                  stroke="rgba(255,255,255,0.88)"
                  strokeWidth={3.2 + clampedForm * 2.4}
                  strokeLinecap="round"
                />
                <path
                  d="M 42 -4 A 44 44 0 0 0 -14 -42"
                  fill="none"
                  stroke="rgba(166,150,126,0.34)"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                />
                <path
                  d="M -28 18 A 34 34 0 0 0 24 24"
                  fill="none"
                  stroke="rgba(255,254,250,0.72)"
                  strokeWidth={2.2 + clampedForm * 1.8}
                  strokeLinecap="round"
                />
              </g>
            </g>
          )}

          {/* 主體：隨攪拌進度由碗心逐漸向外暈展成形的立體手繪濃稠乳白米漿漩渦 */}
          {swirlOpacity > 0.01 && (
            <g transform="translate(140, 118.5) scale(1, 0.522)">
              <g
                mask={clampedForm < 0.99 ? 'url(#swirlFormationMask)' : undefined}
                opacity={swirlOpacity}
                style={{
                  transform: `scale(${swirlScale}) rotate(${swirlAngleDeg * 0.62}deg)`,
                  transition: isKneadingRef.current
                    ? 'transform 55ms linear, opacity 120ms linear'
                    : 'transform 220ms cubic-bezier(0.16, 1, 0.3, 1), opacity 220ms ease-out',
                }}
              >
                <image
                  href={ASSETS.caibaoBatterSwirl}
                  x="-96"
                  y="-96"
                  width="192"
                  height="192"
                  preserveAspectRatio="xMidYMid meet"
                />
              </g>
            </g>
          )}

          {/* 碗緣液面柔暗接觸環 */}
          <ellipse
            cx="140"
            cy="118.5"
            rx="90"
            ry="46.5"
            fill="none"
            stroke="rgba(128,112,92,0.22)"
            strokeWidth="2.8"
          />
        {/* 蒸熟前／後的柔和米漿小酒窩微影 */}
        {showConcaveDimple && (
          <ellipse
            cx="140"
            cy="119"
            rx="38"
            ry="18.5"
            fill="url(#riceBatterDimple)"
          />
        )}
        {/* 輕敲瓷碗或戳破氣泡時的真實液態水波同心漣漪 */}
        {ripplePhase > 0 && isPressingMold && (
          <>
            <ellipse
              cx="140"
              cy="118.5"
              rx={24 + (ripplePhase % 3) * 18}
              ry={12 + (ripplePhase % 3) * 9}
              fill="none"
              stroke="rgba(255,255,255,0.82)"
              strokeWidth="1.9"
            />
            <ellipse
              cx="140"
              cy="119.3"
              rx={27 + (ripplePhase % 3) * 18}
              ry={13.5 + (ripplePhase % 3) * 9}
              fill="none"
              stroke="rgba(154,136,112,0.34)"
              strokeWidth="1.3"
            />
          </>
        )}
      </g>
    </g>
  );
  };

  // 共用：繪製真實手繪台灣懷舊水墨客家餡料堆（依所選鹹／甜餡料動態層疊落入米皮與青花碗）
  const renderFillingArt = (centerY: number, scale = 1) => {
    if (selectedFillings.length === 0) return null;
    const hasSavory = savorySelectedCount > 0;
    const hasSweet = sweetSelectedCount > 0;
    const savoryScale = 0.86 + Math.min(3, savorySelectedCount) * 0.06;
    const sweetScale = 0.88 + Math.min(2, sweetSelectedCount) * 0.07;

    return (
      <g
        transform={`translate(140, ${centerY}) scale(${scale})`}
        filter="url(#softGroundShadow)"
      >
        {hasSavory && hasSweet ? (
          <>
            <g
              transform={`translate(-22, 2) scale(${savoryScale * 0.84})`}
              style={{ transition: 'transform 220ms cubic-bezier(0.16, 1, 0.3, 1)' }}
            >
              <image
                href={ASSETS.caibaoFillingSavory}
                x="-52"
                y="-44"
                width="104"
                height="88"
                preserveAspectRatio="xMidYMid meet"
              />
            </g>
            <g
              transform={`translate(24, 4) scale(${sweetScale * 0.82})`}
              style={{ transition: 'transform 220ms cubic-bezier(0.16, 1, 0.3, 1)' }}
            >
              <image
                href={ASSETS.caibaoFillingSweet}
                x="-50"
                y="-45"
                width="100"
                height="90"
                preserveAspectRatio="xMidYMid meet"
              />
            </g>
          </>
        ) : hasSavory ? (
          <g
            transform={`scale(${savoryScale})`}
            style={{ transition: 'transform 220ms cubic-bezier(0.16, 1, 0.3, 1)' }}
          >
            <image
              href={ASSETS.caibaoFillingSavory}
              x="-58"
              y="-49"
              width="116"
              height="98"
              preserveAspectRatio="xMidYMid meet"
            />
          </g>
        ) : (
          <g
            transform={`scale(${sweetScale})`}
            style={{ transition: 'transform 220ms cubic-bezier(0.16, 1, 0.3, 1)' }}
          >
            <image
              href={ASSETS.caibaoFillingSweet}
              x="-55"
              y="-50"
              width="110"
              height="100"
              preserveAspectRatio="xMidYMid meet"
            />
          </g>
        )}
      </g>
    );
  };

  // 共用：蒸前與蒸後完全一致的手繪台灣懷舊水墨「清香竹葉墊」（精準收束於竹蒸籠內緣之內，不超出籠壁）
  const renderSteamerLeafPad = (isSteamed = false) => (
    <g
      style={{
        filter: isSteamed
          ? 'brightness(0.93) saturate(1.08) contrast(1.02)'
          : 'none',
        transition: 'filter 450ms ease-out',
      }}
    >
      <image
        href={ASSETS.caibaoLeafShared}
        x="48"
        y="50"
        width="184"
        height="176"
        preserveAspectRatio="xMidYMid meet"
      />
    </g>
  );

  // 繪製塑形過程與入籠前的「未蒸熟生坯」（粉霧啞光生米皮，與蒸熟出爐後的晶亮彈潤成品明確區分）
  const renderShapedCake = (isSteamed: boolean, withLeafPad = false) => {
    if (baseId === 'shuiban') {
      return (
        <g>
          {/* 蒸熟前：站立式青花碗與柔滑生米漿，戳破氣泡時泛起生漿細紋 */}
          {renderCeladonBowl(
            isSteamed,
            isPressingMold ? poppedBubbles.length + 1 : 0,
            stirAngle,
            1.02
          )}
          {renderFillingArt(116, 0.78)}
        </g>
      );
    }

    if (baseId === 'honggui') {
      const imprintStrength = isSteamed ? 1 : Math.min(1, moldPresses / 3);
      return (
        <g filter="url(#softGroundShadow)">
          {withLeafPad && renderSteamerLeafPad()}
          {/* 未壓印前：手繪生紅麴米糰 */}
          <g
            opacity={Math.max(0.04, 1 - imprintStrength * 0.96)}
            style={{ transition: 'opacity 280ms ease-out' }}
          >
            <image
              href={ASSETS.caibaoDoughHongguiRaw}
              x="58"
              y="72"
              width="164"
              height="136"
              preserveAspectRatio="xMidYMid meet"
            />
          </g>
          {/* 壓印後（蒸熟前）：淡粉霧啞光、微覆手粉的未蒸紅龜粄生坯 */}
          <g
            opacity={imprintStrength}
            style={{
              transformOrigin: '140px 140px',
              transform: `scale(${0.92 + imprintStrength * 0.08})`,
              transition: 'opacity 300ms ease-out, transform 300ms cubic-bezier(0.16, 1, 0.3, 1)',
            }}
          >
            <image
              href={ASSETS.caibaoRawShapedHonggui}
              x="66"
              y="78"
              width="148"
              height="126"
              preserveAspectRatio="xMidYMid meet"
            />
          </g>
        </g>
      );
    }

    // 經典白米皮（純白生米皮）/ 艾草青米皮（粉霧淺青生米皮）：隨五次收口漸進捏成「未蒸熟生坯」
    const pinchRatio = isSteamed ? 1 : pinchedNodes.length / PINCH_POINTS.length;
    const rawDoughOpacity = Math.max(0, 1 - pinchRatio * 1.05);
    const shapedOpacity = pinchRatio === 0 ? 0 : 0.24 + pinchRatio * 0.76;

    return (
      <g filter="url(#softGroundShadow)">
        {withLeafPad && renderSteamerLeafPad()}
        {/* 尚未完全收口前：手繪生米皮與客餡隨捏合次數逐漸收攏包覆 */}
        {rawDoughOpacity > 0.02 && (
          <g
            opacity={rawDoughOpacity}
            style={{
              transformOrigin: '140px 144px',
              transform: `scale(${1.06 - pinchRatio * 0.14}, ${0.95 - pinchRatio * 0.08})`,
              transition: 'opacity 280ms ease-out, transform 280ms cubic-bezier(0.16, 1, 0.3, 1)',
            }}
          >
            <image
              href={rawDoughImg}
              x="54"
              y="68"
              width="172"
              height="146"
              preserveAspectRatio="xMidYMid meet"
            />
            {renderFillingArt(138, Math.max(0.55, 0.92 - pinchRatio * 0.28))}
          </g>
        )}

        {/* 逐節捏褶後浮現的「未蒸熟生坯」（純白／淺青粉霧不透光，無蒸熟油亮光澤，待入蒸轉化） */}
        {shapedOpacity > 0 && (
          <g
            opacity={shapedOpacity}
            style={{
              transformOrigin: '140px 142px',
              transform: `scale(${0.86 + pinchRatio * 0.14})`,
              transition: 'opacity 320ms ease-out, transform 320ms cubic-bezier(0.16, 1, 0.3, 1)',
            }}
          >
            <image
              href={rawShapedCakeImg}
              x="60"
              y="76"
              width="160"
              height="128"
              preserveAspectRatio="xMidYMid meet"
            />
          </g>
        )}
      </g>
    );
  };

  return (
    <div className="space-y-9">
      {/* 老舖門面刊頭：北埔老街・鄒記菜包舖水彩繪卷 */}
      <header className="xuan-paper archive-frame overflow-hidden border border-[#6E4E2E]/30">
        <div className="relative aspect-[16/8.2] sm:aspect-[16/7] w-full overflow-hidden bg-[#ECE3D1]">
          <img
            src={ASSETS.caibaoShopfront}
            alt="北埔老街客家菜包老舖晨霧水彩畫卷"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover object-center select-none"
          />
          {/* 下緣文藝墨霧漸層，確保標題高對比且保留上方老街店面與「北埔客家菜包」木匾 */}
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-[#241A12]/88 via-[#241A12]/28 to-transparent"
          />

          {/* 右上角直書老舖小簽 */}
          <div
            aria-hidden="true"
            className="hidden sm:flex flex-col items-center absolute top-4 right-5 px-2 py-2.5 bg-[#FAF4E8]/92 border border-[#7D5830]/45 text-[#4A321F] font-serif-tc text-[11px] tracking-[0.28em] shadow-xs"
            style={{ writingMode: 'vertical-rl' }}
          >
            竹籠晨煙 · 鄒記老舖
          </div>

          <div className="absolute inset-x-0 bottom-0 p-5 sm:p-7 flex flex-col sm:flex-row sm:items-end justify-between gap-3 text-[#FAF4E8]">
            <div className="space-y-1.5 max-w-2xl">
              <p className="text-[11px] sm:text-xs tracking-[0.24em] text-[#E8CFA1] font-serif-tc">
                第四站 · 鄒記菜包 · 北埔老街米食舖
              </p>
              <h3 className="font-serif-tc text-2xl sm:text-[28px] font-bold tracking-wider text-[#FFFBF2] leading-snug">
                舌尖記憶：菜包老舖與客庄米食誌
              </h3>
              <p className="font-serif-tc text-xs sm:text-sm text-[#EFE3CE]/95 leading-relaxed">
                「晨霧未散的北埔巷口，藍染布簾隨風輕晃，竹籠掀開一縷白煙，柚葉托起溫熱米香，喚醒一代代客庄人的舌尖記憶。」
              </p>
            </div>
            <span className="text-[11px] font-serif-tc tracking-[0.18em] text-[#E6CE9E] whitespace-nowrap shrink-0">
              晨炊手路 · 歲時米香
            </span>
          </div>
        </div>

        {/* 老菜包店鋪木櫃「今日蒸籠出爐單」橫幅 */}
        <div className="px-5 sm:px-7 py-3 bg-[#F3E9D6] border-t border-[#7D5830]/25 flex flex-wrap items-center justify-between gap-x-6 gap-y-1.5 text-xs font-serif-tc text-[#4E3824]">
          <span className="font-bold tracking-[0.22em] text-[#8E3B2B]">
            今日蒸籠出爐單
          </span>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[#5E4732] tracking-wider">
            <span>經典白米豬籠粄</span>
            <span aria-hidden="true" className="opacity-45">·</span>
            <span>山野艾草草仔粿</span>
            <span aria-hidden="true" className="opacity-45">·</span>
            <span>喜慶木模紅龜粄</span>
            <span aria-hidden="true" className="opacity-45">·</span>
            <span>青花瓷碗傳統水粄</span>
          </div>
        </div>
      </header>

      {/* 壹、細膩手感：老舖案頭・客家米食手作工坊 */}
      <section className="xuan-paper archive-frame p-5 sm:p-8 space-y-6 bg-[#FAF5EA]/95 border border-[#6E4E2E]/25">
        <div className="flex flex-col gap-4 pb-5 border-b border-[#6E4E2E]/18">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div className="space-y-1">
              <p className="text-[11px] tracking-[0.26em] text-[#7D5830] font-serif-tc">
                老舖灶腳案頭 · 四款米皮手路體驗
              </p>
              <h4 className="font-serif-tc text-xl font-bold text-[#2C241E] tracking-wide">
                壹、走進菜包舖案頭，親手製一顆客家米食
              </h4>
              <p className="text-xs text-[#645344] leading-relaxed">
                仿若清晨站在北埔菜包店木桌前，先擇定今日米皮基底，在木案頭依序揉捏調漿、舀入自選餡料、捏塑成形，待成坯後再取出竹蒸籠入籠文火蒸熟。
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                soundEngine.playPageTurn();
                resetWorkshop(baseId);
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-[#7D5830]/30 bg-[#F6EFE0] hover:bg-[#EDE1CA] text-xs font-serif-tc text-[#5A422C] cursor-pointer transition-colors whitespace-nowrap"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              清空案頭重做
            </button>
          </div>

          {/* 四款客家米皮／米漿選擇器（老舖宣紙色票＋手寫木牌感） */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {RICE_CAKE_BASES.map((base, idx) => {
              const active = base.id === baseId;
              const numChar = ['壹', '貳', '參', '肆'][idx];
              return (
                <button
                  key={base.id}
                  type="button"
                  onClick={() => handleSelectBase(base.id)}
                  className={`group relative px-3.5 py-3 text-left border transition-all duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C67622] ${
                    active
                      ? 'border-[#8C5121] bg-[#FFFDF8] shadow-[0_8px_18px_-12px_rgba(90,61,40,0.45)] -translate-y-0.5'
                      : 'border-[#7D5830]/22 bg-[#F5EDDD]/80 hover:bg-[#EFE3CC] hover:border-[#7D5830]/45'
                  }`}
                >
                  {/* 選中時右上角極細硃砂小方印 */}
                  <span
                    className={`absolute top-2.5 right-2.5 w-4 h-4 text-[9px] font-serif-tc font-bold flex items-center justify-center border transition-colors ${
                      active
                        ? 'border-[#9E3B2B] text-[#9E3B2B] bg-[#FAF2E8]'
                        : 'border-[#7D5830]/30 text-[#8E6D49]'
                    }`}
                  >
                    {numChar}
                  </span>
                  <div className="flex items-center gap-2 pr-5">
                    <span
                      className="w-4 h-4 rounded-full shrink-0 border border-[#352315]/25 shadow-inner"
                      style={{ backgroundColor: base.swatchHex }}
                    />
                    <span className="font-serif-tc font-bold text-sm text-[#2C241E] truncate">
                      {base.name}
                    </span>
                  </div>
                  <p className="text-[11px] text-[#6B5A49] mt-1.5 leading-snug font-serif-tc">
                    {base.cakeName} · {base.alias}
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-center">
          {/* 左側：台灣懷舊水墨老舖灶腳案頭互動畫布 */}
          <div className="lg:col-span-6 flex flex-col items-center">
            <div
              ref={canvasBoxRef}
              onPointerDown={handleDoughPointerDown}
              onPointerMove={handleDoughPointerMove}
              onPointerUp={handleDoughPointerUp}
              onPointerCancel={handleDoughPointerUp}
              className={`relative w-full max-w-[388px] aspect-square overflow-hidden border border-[#6E4D2D]/45 ring-1 ring-inset ring-[#FAF3E4]/50 shadow-[0_22px_42px_-18px_rgba(48,30,17,0.5)] bg-[#EDE3CF] touch-none select-none ${
                stage === 0 && kneadProgress < 100 ? 'cursor-grab active:cursor-grabbing' : ''
              }`}
            >
              {/* 台灣懷舊水墨淡彩：北埔菜包老舖乾淨木案頭底圖（製作階段無蒸籠，僅保留遠景柴燒紅磚灶、藍染布與案頭佐料） */}
              <img
                src={ASSETS.caibaoWorkbenchNoSteamerInk}
                alt="北埔菜包老舖灶腳木案頭台灣懷舊水墨畫卷"
                referrerPolicy="no-referrer"
                className="absolute inset-0 w-full h-full object-cover select-none pointer-events-none"
              />

              {/* 台灣懷舊水墨手繪竹蒸籠底層：製作與先墊竹葉時皆不出現，待「再拿出竹蒸籠」後才置於案頭中央（寬度 64%，讓蒸籠明顯大於食物） */}
              <div
                aria-hidden="true"
                className={`absolute z-[5] w-[64%] flex items-center justify-center pointer-events-none transition-all duration-700 ease-out ${
                  showSteamerBase ? 'opacity-100' : 'opacity-0'
                }`}
                style={{
                  left: '50.2%',
                  top: '58.5%',
                  transform: showSteamerBase
                    ? 'translate(-50%, -50%) scale(1)'
                    : 'translate(-50%, calc(-50% + 26px)) scale(0.92)',
                }}
              >
                <img
                  src={ASSETS.caibaoSteamerBaseInk}
                  alt="手繪台灣懷舊水墨竹編蒸籠底層"
                  referrerPolicy="no-referrer"
                  className="w-full h-auto object-contain drop-shadow-[0_14px_18px_rgba(38,22,10,0.48)]"
                />
              </div>

              {/* 宣紙淡墨暗角與老舖溫潤暈光 */}
              <div
                aria-hidden="true"
                className="absolute inset-0 pointer-events-none"
                style={{
                  background:
                    'radial-gradient(circle at 50% 56%, rgba(255,250,240,0) 44%, rgba(44,29,17,0.18) 100%)',
                }}
              />

              {/* 左上紅磚柴灶文火蒸炊時的溫暖爐火呼吸光暈 */}
              {/* 常駐老舖情境：左上紅磚柴灶常時微微閃動的爐火餘暉與嫋嫋晨煙 */}
              <div
                aria-hidden="true"
                className={`absolute inset-0 pointer-events-none transition-opacity duration-700 ${
                  isActivelySteaming ? 'opacity-100 animate-pulse' : 'opacity-45'
                }`}
                style={{
                  background: isActivelySteaming
                    ? 'radial-gradient(circle at 28% 36%, rgba(242,148,48,0.42) 0%, rgba(214,104,28,0.18) 25%, transparent 52%), radial-gradient(circle at 50% 56%, rgba(226,142,54,0.12) 22%, rgba(188,92,28,0.22) 38%, transparent 58%)'
                    : 'radial-gradient(circle at 28% 36%, rgba(236,142,46,0.24) 0%, rgba(204,104,32,0.08) 22%, transparent 44%)',
                }}
              />
              {/* 遠景紅磚灶竹蒸籠常時緩緩飄散的淡墨水彩白煙 */}
              <div
                aria-hidden="true"
                className="absolute pointer-events-none w-[28%] h-[28%] opacity-55"
                style={{ left: '21%', top: '12%', transform: 'translate(-50%, -50%)' }}
              >
                <svg className="w-full h-full" viewBox="0 0 100 100" fill="none">
                  <path
                    className="animate-steam"
                    d="M32 88 C22 66, 42 46, 30 24 C24 14, 34 8, 30 2"
                    stroke="#FFFDF7"
                    strokeWidth="3.2"
                    strokeLinecap="round"
                    opacity="0.72"
                  />
                  <path
                    className="animate-steam"
                    style={{ animationDelay: '0.85s' }}
                    d="M64 90 C74 64, 54 44, 66 22 C72 12, 62 6, 66 2"
                    stroke="#FBF5E8"
                    strokeWidth="2.8"
                    strokeLinecap="round"
                    opacity="0.65"
                  />
                </svg>
              </div>

              {/* 左下角文藝宣紙老舖圖版落款（含當前手路步驟，不遮擋柴灶與中央竹蒸籠） */}
              <div
                aria-hidden="true"
                className="absolute bottom-2.5 left-2.5 z-20 px-2.5 py-1 bg-[#FAF3E4]/90 backdrop-blur-[1px] border border-[#6E4D2D]/38 text-[#3F2A18] font-serif-tc text-[10px] tracking-[0.18em] shadow-xs pointer-events-none flex items-center gap-1.5"
              >
                <span className="text-[#8E3B2B] font-bold">北埔老舖</span>
                <span className="opacity-45">·</span>
                <span>{stageSealCaption}</span>
              </div>

              {/* 精準座落於案頭中央（放入竹蒸籠後，竹葉與米食完整收束於蒸籠內徑中，絕不超出籠壁） */}
              <div
                className="absolute z-10 w-[52%] h-[52%] flex items-center justify-center transition-all duration-500 ease-out"
                style={{
                  left: '50.2%',
                  top: showSteamerBase ? '53.6%' : '56%',
                  transform: showSteamerBase
                    ? 'translate(-50%, -50%) scale(0.84)'
                    : 'translate(-50%, -50%) scale(1)',
                }}
              >
                {/* 步驟 0～3（蓋籠前）：100% 真實手繪台灣懷舊工筆水墨淡彩互動製作過程 */}
                {stage < 4 && (
                  <svg
                    viewBox="0 0 280 280"
                    className={`w-full h-full overflow-visible transition-opacity duration-500 ${
                      isActivelySteaming ? 'opacity-0' : 'opacity-100'
                    }`}
                  >
                    <defs>
                      {/* 溫潤淡墨落地投影，讓手繪米糰、餡料與青花碗立體貼合竹蒸籠底條 */}
                      <filter id="softGroundShadow" x="-22%" y="-22%" width="144%" height="144%">
                        <feDropShadow
                          dx="0"
                          dy="7"
                          stdDeviation="6"
                          floodColor="#2E1D10"
                          floodOpacity="0.34"
                        />
                      </filter>
                      <radialGradient id="palmPressShadow" cx="50%" cy="50%" r="50%">
                        <stop offset="0%" stopColor="#3B2616" stopOpacity="0.32" />
                        <stop offset="65%" stopColor="#3B2616" stopOpacity="0.12" />
                        <stop offset="100%" stopColor="#3B2616" stopOpacity="0" />
                      </radialGradient>
                      <radialGradient id="doughPocketShade" cx="50%" cy="50%" r="50%">
                        <stop offset="0%" stopColor="#2F1E10" stopOpacity="0.18" />
                        <stop offset="70%" stopColor="#2F1E10" stopOpacity="0.05" />
                        <stop offset="100%" stopColor="#2F1E10" stopOpacity="0" />
                      </radialGradient>
                      {/* 站立式青花瓷碗內緣橢圓裁切 */}
                      <clipPath id="bowlStandingBatterClip">
                        <ellipse cx="140" cy="118.5" rx="91" ry="47.5" />
                      </clipPath>
                      {/* 隨攪拌進度由碗心柔邊向外擴展的漩渦成形遮罩 */}
                      {(() => {
                        const f = stage === 0 ? Math.min(1, kneadProgress / 100) : 1;
                        return (
                          <>
                            <radialGradient id="swirlRevealGrad" cx="50%" cy="50%" r="50%">
                              <stop
                                offset="0%"
                                stopColor="#FFFFFF"
                                stopOpacity={Math.min(1, f * 1.65)}
                              />
                              <stop
                                offset={`${Math.max(10, Math.round(f * 76))}%`}
                                stopColor="#FFFFFF"
                                stopOpacity={Math.min(1, f * 1.15)}
                              />
                              <stop
                                offset={`${Math.min(100, Math.round(24 + f * 76))}%`}
                                stopColor="#FFFFFF"
                                stopOpacity={f > 0.8 ? (f - 0.8) / 0.2 : 0}
                              />
                              <stop offset="100%" stopColor="#000000" stopOpacity="0" />
                            </radialGradient>
                            <mask id="swirlFormationMask">
                              <rect
                                x="-110"
                                y="-110"
                                width="220"
                                height="220"
                                fill="url(#swirlRevealGrad)"
                              />
                            </mask>
                          </>
                        );
                      })()}
                      <radialGradient id="riceBatterSurface" cx="42%" cy="38%" r="62%">
                        <stop offset="0%" stopColor="#FFFDF9" stopOpacity="0.98" />
                        <stop offset="52%" stopColor="#F6F0E3" stopOpacity="0.95" />
                        <stop offset="86%" stopColor="#E6DCC8" stopOpacity="0.92" />
                        <stop offset="100%" stopColor="#D4C6AE" stopOpacity="0.94" />
                      </radialGradient>
                      <radialGradient id="riceBatterDimple" cx="50%" cy="46%" r="55%">
                        <stop offset="0%" stopColor="#D6C6AC" stopOpacity="0.55" />
                        <stop offset="70%" stopColor="#E4D8C4" stopOpacity="0.22" />
                        <stop offset="100%" stopColor="#F6F0E3" stopOpacity="0" />
                      </radialGradient>
                      {/* 擬真透明米漿氣泡球體漸層與微暗接觸影 */}
                      <radialGradient id="realBubbleDome" cx="34%" cy="30%" r="68%">
                        <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.92" />
                        <stop offset="28%" stopColor="#FCF8F0" stopOpacity="0.52" />
                        <stop offset="68%" stopColor="#E5D9C4" stopOpacity="0.34" />
                        <stop offset="88%" stopColor="#BBA98F" stopOpacity="0.54" />
                        <stop offset="100%" stopColor="#8F7C64" stopOpacity="0.64" />
                      </radialGradient>
                      <radialGradient id="realBubbleShadow" cx="50%" cy="50%" r="50%">
                        <stop offset="0%" stopColor="#6D5A44" stopOpacity="0.36" />
                        <stop offset="65%" stopColor="#6D5A44" stopOpacity="0.14" />
                        <stop offset="100%" stopColor="#6D5A44" stopOpacity="0" />
                      </radialGradient>
                    </defs>

                    {/* 步驟 0：真實手繪水墨生米糰揉捏展薄皮／青花瓷碗濃稠米漿＋竹匙擬真畫圓旋轉調漿（同擂茶手感） */}
                    {stage === 0 && (
                      <g
                        style={{
                          transformOrigin: '140px 144px',
                          transform: baseId === 'shuiban' ? 'none' : doughSquishScale,
                          transition: 'transform 130ms cubic-bezier(0.16, 1, 0.3, 1)',
                        }}
                      >
                        {baseId === 'shuiban' ? (
                          (() => {
                            const rad = (stirAngle * Math.PI) / 180;
                            const spoonX = 140 + Math.cos(rad) * 44;
                            const spoonY = 118.5 + Math.sin(rad) * 21;
                            const tiltDeg = -14 + Math.cos(rad) * 10;
                            const swirlForm = Math.min(1, kneadProgress / 100);
                            const swirlScale = 0.56 + swirlForm * 0.46;
                            return (
                              <g>
                                {renderCeladonBowl(false, 0, stirAngle, swirlScale, swirlForm)}

                                {/* 真實手繪水墨古早手工竹匙：繞著站立式青花碗口滑順畫圓攪拌米漿 */}
                                <g>
                                  {/* 匙尖壓入濃稠米漿的柔和暗影與乳白液面波環 */}
                                  <ellipse
                                    cx={spoonX + 3}
                                    cy={spoonY + 3.5}
                                    rx="16"
                                    ry="8"
                                    fill="rgba(78,62,44,0.2)"
                                    style={{
                                      transition: isKneadingRef.current
                                        ? 'all 55ms linear'
                                        : 'all 220ms cubic-bezier(0.16, 1, 0.3, 1)',
                                    }}
                                  />
                                  <ellipse
                                    cx={spoonX}
                                    cy={spoonY}
                                    rx="14"
                                    ry="7.2"
                                    fill="rgba(255,253,246,0.72)"
                                    stroke="rgba(164,146,120,0.38)"
                                    strokeWidth="1.2"
                                    style={{
                                      transition: isKneadingRef.current
                                        ? 'all 55ms linear'
                                        : 'all 220ms cubic-bezier(0.16, 1, 0.3, 1)',
                                    }}
                                  />
                                  <g
                                    transform={`translate(${spoonX - 10}, ${spoonY + 2}) rotate(${tiltDeg})`}
                                    style={{
                                      transition: isKneadingRef.current
                                        ? 'transform 55ms linear'
                                        : 'transform 220ms cubic-bezier(0.16, 1, 0.3, 1)',
                                    }}
                                  >
                                    <image
                                      href={ASSETS.caibaoBambooSpoon}
                                      x="-20"
                                      y="-122"
                                      width="142"
                                      height="142"
                                      preserveAspectRatio="xMidYMid meet"
                                      style={{
                                        filter: 'drop-shadow(3px 8px 6px rgba(42,26,14,0.36))',
                                      }}
                                    />
                                  </g>
                                </g>
                              </g>
                            );
                          })()
                        ) : (
                          <g>
                            {/* 揉捏時案頭輕揚散落的細膩糯米手粉微塵 */}
                            {[
                              [62, 108, 2.5],
                              [214, 114, 2.8],
                              [72, 186, 2.6],
                              [208, 182, 2.2],
                              [142, 66, 2.4],
                              [92, 86, 2.0],
                              [192, 90, 2.1],
                              [174, 202, 2.3],
                            ].map(([x, y, r], i) => (
                              <circle
                                key={`${flourBurstKey}-${i}`}
                                cx={x + ((flourBurstKey + i) % 3 - 1) * 2.1}
                                cy={y + ((flourBurstKey + i) % 2) * 1.9}
                                r={r}
                                fill="#FFFDF8"
                                opacity={0.5 + kneadProgress * 0.004}
                              />
                            ))}

                            {/* 真實手繪台灣水墨生米糰：隨揉捏進度由圓厚米糰逐漸壓扁延展為薄透圓米皮 */}
                            <g
                              filter="url(#softGroundShadow)"
                              style={{
                                transformOrigin: '140px 148px',
                                transform: `scale(${0.84 + kneadProgress * 0.004}, ${0.9 - kneadProgress * 0.0018})`,
                                transition: 'transform 160ms cubic-bezier(0.16, 1, 0.3, 1)',
                              }}
                            >
                              <image
                                href={rawDoughImg}
                                x="44"
                                y="58"
                                width="192"
                                height="166"
                                preserveAspectRatio="xMidYMid meet"
                              />
                              {/* 追隨掌心／游標的柔和揉壓暗影 */}
                              {kneadProgress > 0 && kneadProgress < 100 && (
                                <ellipse
                                  cx={kneadSpot.x}
                                  cy={kneadSpot.y}
                                  rx="28"
                                  ry="18"
                                  fill="url(#palmPressShadow)"
                                />
                              )}
                            </g>
                          </g>
                        )}
                      </g>
                    )}

                    {/* 放料階段：白米／艾草／紅龜於步驟 1 舀入客餡，水粄於戳破氣泡後的步驟 2 放料 */}
                    {isFillingStage && (
                      <g
                        onClick={() => {
                          if (selectedFillings.length >= 1) {
                            soundEngine.playPageTurn();
                            if (baseId === 'shuiban') {
                              setSteamState('leaf_placed');
                              setStage(3);
                            } else {
                              setStage(2);
                            }
                          }
                        }}
                        className={selectedFillings.length >= 1 ? 'cursor-pointer' : ''}
                      >
                        {baseId === 'shuiban' ? (
                          <g>
                            {renderCeladonBowl(false, 0, stirAngle, 1.02)}
                            {renderFillingArt(116, 0.78)}
                            {selectedFillings.length > 0 && (
                              <image
                                href={ASSETS.caibaoBambooSpoon}
                                x="150"
                                y="4"
                                width="124"
                                height="124"
                                preserveAspectRatio="xMidYMid meet"
                                opacity="0.92"
                                style={{
                                  filter: 'drop-shadow(0px 6px 6px rgba(42,26,14,0.34))',
                                }}
                              />
                            )}
                          </g>
                        ) : (
                          <g filter="url(#softGroundShadow)">
                            {/* 展薄後更寬、更扁平柔薄的手繪生米皮 */}
                            <g
                              style={{
                                transformOrigin: '140px 148px',
                                transform: 'scale(1.24, 0.72)',
                              }}
                            >
                              <image
                                href={rawDoughImg}
                                x="44"
                                y="58"
                                width="192"
                                height="166"
                                preserveAspectRatio="xMidYMid meet"
                              />
                            </g>
                            {/* 薄米皮中央淺凹承餡窩影 */}
                            <ellipse
                              cx="140"
                              cy="146"
                              rx="64"
                              ry="33"
                              fill="url(#doughPocketShade)"
                            />
                            {/* 手繪水墨客家餡料堆（旅人尚未點選時為空白薄米皮） */}
                            {renderFillingArt(140, 0.94)}
                            {/* 舀入餡料後顯示輕靠案緣的古早手雕竹匙 */}
                            {selectedFillings.length > 0 && (
                              <image
                                href={ASSETS.caibaoBambooSpoon}
                                x="154"
                                y="14"
                                width="110"
                                height="110"
                                preserveAspectRatio="xMidYMid meet"
                                opacity="0.9"
                                style={{
                                  filter: 'drop-shadow(0px 6px 6px rgba(42,26,14,0.34))',
                                }}
                              />
                            )}
                          </g>
                        )}
                      </g>
                    )}

                    {/* 塑形／去泡階段：水粄於步驟 1 先戳破純淨米漿上的氣泡；白米／艾草／紅龜於步驟 2 捏褶或木模壓印 */}
                    {isShapeStage && (
                      <g>
                        {baseId === 'shuiban'
                          ? renderCeladonBowl(
                              false,
                              isPressingMold ? poppedBubbles.length + 1 : 0,
                              stirAngle,
                              1.02
                            )
                          : renderShapedCake(false)}

                        {/* 豬籠粄 5 處放大版文藝硃砂漢字收口節點（沿真實手繪褶脊排列，加大點擊區） */}
                        {!isMoldBased &&
                          PINCH_POINTS.map((pt, idx) => {
                            const pinched = pinchedNodes.includes(idx);
                            return (
                              <g
                                key={idx}
                                onClick={() => handlePinchNode(idx)}
                                className="cursor-pointer"
                                role="button"
                                aria-label={`捏合第 ${pt.label} 處收口褶紋`}
                              >
                                {/* 加大透明觸控點擊熱區，滑鼠與手指皆輕鬆好點 */}
                                {!pinched && (
                                  <circle
                                    cx={pt.x}
                                    cy={pt.y}
                                    r="24"
                                    fill="transparent"
                                  />
                                )}
                                {!pinched && (
                                  <circle
                                    cx={pt.x}
                                    cy={pt.y}
                                    r="18.5"
                                    fill="rgba(250,243,228,0.88)"
                                    stroke="#9E3B2B"
                                    strokeWidth="1.6"
                                    strokeDasharray="3.5 2.5"
                                  />
                                )}
                                <circle
                                  cx={pt.x}
                                  cy={pt.y}
                                  r={pinched ? 6.2 : 12.5}
                                  fill={pinched ? '#4A6352' : '#A34232'}
                                  stroke="#FAF5E8"
                                  strokeWidth="1.8"
                                />
                                {!pinched && (
                                  <text
                                    x={pt.x}
                                    y={pt.y + 4.4}
                                    textAnchor="middle"
                                    fill="#FFFBF2"
                                    fontSize="12.5"
                                    fontWeight="700"
                                    fontFamily="Noto Serif TC, serif"
                                  >
                                    {pt.label}
                                  </text>
                                )}
                              </g>
                            );
                          })}

                        {/* 紅龜粄：真實手繪台灣懷舊水墨「古早雕刻木質紅龜印模」按壓互動 */}
                        {baseId === 'honggui' && moldPresses < 3 && (
                          <g
                            onClick={handleMoldPress}
                            className="cursor-pointer"
                            style={{
                              transformOrigin: '140px 140px',
                              transform: isPressingMold
                                ? 'translate(-4px, 12px) scale(0.94) rotate(-5deg)'
                                : 'translate(14px, -22px) scale(1.02) rotate(3deg)',
                              transition: 'transform 170ms cubic-bezier(0.16, 1, 0.3, 1)',
                            }}
                          >
                            <image
                              href={ASSETS.caibaoWoodMoldInk}
                              x="44"
                              y="44"
                              width="206"
                              height="162"
                              preserveAspectRatio="xMidYMid meet"
                              opacity={isPressingMold ? 0.96 : 0.86}
                              style={{
                                filter: 'drop-shadow(0px 10px 10px rgba(45,27,14,0.42))',
                              }}
                            />
                          </g>
                        )}

                        {/* 傳統水粄：青花碗濃稠米漿上的擬真透明薄液氣泡球，逐顆輕點戳破 */}
                        {baseId === 'shuiban' && (
                          <g>
                            {SHUIBAN_BUBBLES.filter(
                              (b) => !poppedBubbles.includes(b.id)
                            ).map((b) => (
                              <g
                                key={b.id}
                                onClick={() => handlePopBubble(b.id)}
                                className="cursor-pointer group"
                                role="button"
                                aria-label={`戳破第 ${b.id + 1} 顆米漿氣泡`}
                              >
                                {/* 放大透明觸控熱區，滑鼠與手指都輕鬆好點 */}
                                <circle
                                  cx={b.x}
                                  cy={b.y}
                                  r={b.r + 11}
                                  fill="transparent"
                                />
                                {/* 液面微凹柔和接觸底影（讓氣泡真實浮於乳白米漿上） */}
                                <ellipse
                                  cx={b.x + 1.4}
                                  cy={b.y + b.r * 0.42}
                                  rx={b.r * 1.16}
                                  ry={b.r * 0.72}
                                  fill="url(#realBubbleShadow)"
                                />
                                {/* 珍珠乳白半透明液膜氣泡本體（無生硬粗框） */}
                                <circle
                                  cx={b.x}
                                  cy={b.y}
                                  r={b.r}
                                  fill="url(#realBubbleDome)"
                                  stroke="rgba(255,255,255,0.78)"
                                  strokeWidth="0.9"
                                />
                                {/* 氣泡表層微弱彩虹薄膜折射弧 */}
                                <path
                                  d={`M${b.x - b.r * 0.62} ${b.y - b.r * 0.16} A${b.r * 0.72} ${b.r * 0.72} 0 0 1 ${b.x + b.r * 0.18} ${b.y - b.r * 0.68}`}
                                  fill="none"
                                  stroke="rgba(255,255,255,0.92)"
                                  strokeWidth={Math.max(1.5, b.r * 0.2)}
                                  strokeLinecap="round"
                                />
                                {/* 左上銳利窗光亮點 */}
                                <ellipse
                                  cx={b.x - b.r * 0.34}
                                  cy={b.y - b.r * 0.36}
                                  rx={b.r * 0.28}
                                  ry={b.r * 0.15}
                                  transform={`rotate(-32 ${b.x - b.r * 0.34} ${b.y - b.r * 0.36})`}
                                  fill="#FFFFFF"
                                  opacity="0.96"
                                />
                                {/* 右下角柔和環境反光弧 */}
                                <path
                                  d={`M${b.x + b.r * 0.18} ${b.y + b.r * 0.62} A${b.r * 0.68} ${b.r * 0.68} 0 0 0 ${b.x + b.r * 0.64} ${b.y + b.r * 0.12}`}
                                  fill="none"
                                  stroke="rgba(255,250,242,0.68)"
                                  strokeWidth="1.15"
                                  strokeLinecap="round"
                                />
                              </g>
                            ))}

                            {/* 剛戳破氣泡時的擬真液態擴散水紋與乳白微飛沫 */}
                            {lastPoppedBubble && (
                              <g
                                key={lastPoppedBubble.key}
                                className="pointer-events-none"
                              >
                                <ellipse
                                  cx={lastPoppedBubble.x}
                                  cy={lastPoppedBubble.y}
                                  rx="14"
                                  ry="8"
                                  fill="none"
                                  stroke="rgba(255,255,255,0.92)"
                                  strokeWidth="1.8"
                                  className="animate-bubble-pop-ring"
                                />
                                <ellipse
                                  cx={lastPoppedBubble.x}
                                  cy={lastPoppedBubble.y + 0.8}
                                  rx="16"
                                  ry="9.2"
                                  fill="none"
                                  stroke="rgba(148,128,104,0.45)"
                                  strokeWidth="1.1"
                                  className="animate-bubble-pop-ring"
                                />
                                <circle
                                  cx={lastPoppedBubble.x - 10}
                                  cy={lastPoppedBubble.y - 6}
                                  r="1.6"
                                  fill="#FFFDF8"
                                  opacity="0.88"
                                />
                                <circle
                                  cx={lastPoppedBubble.x + 11}
                                  cy={lastPoppedBubble.y - 4}
                                  r="1.4"
                                  fill="#FFFDF8"
                                  opacity="0.84"
                                />
                                <circle
                                  cx={lastPoppedBubble.x + 4}
                                  cy={lastPoppedBubble.y + 9}
                                  r="1.2"
                                  fill="#F6F0E3"
                                  opacity="0.8"
                                />
                              </g>
                            )}
                          </g>
                        )}
                      </g>
                    )}

                    {/* 步驟 3（蓋蓋前）：依序先墊清香竹葉 → 再拿出竹蒸籠放入生坯 */}
                    {stage === 3 &&
                      !isActivelySteaming &&
                      renderShapedCake(false, hasPlacedLeaf)}
                  </svg>
                )}

                {/* 步驟 4：蒸熟掀蓋出爐！底層沿用與蒸前完全相同形狀與樣貌的竹葉墊，僅上方米食轉化為晶亮微透的蒸熟成品 */}
                {stage === 4 && (
                  <div className="relative w-full h-full flex items-center justify-center animate-page-reveal">
                    {baseId === 'shuiban' ? (
                      <img
                        src={finishedCakeImg}
                        alt={`${activeBase.cakeName}台灣懷舊水墨蒸熟出爐成品`}
                        referrerPolicy="no-referrer"
                        className="w-[100%] h-[100%] -translate-y-1 object-contain select-none pointer-events-none drop-shadow-[0_12px_16px_rgba(40,24,12,0.5)] brightness-[1.03] saturate-[1.08] contrast-[1.04]"
                      />
                    ) : (
                      <svg
                        viewBox="0 0 280 280"
                        className="w-full h-full overflow-visible"
                      >
                        <defs>
                          <filter
                            id="steamedFinishShadow"
                            x="-22%"
                            y="-22%"
                            width="144%"
                            height="144%"
                          >
                            <feDropShadow
                              dx="0"
                              dy="6"
                              stdDeviation="5"
                              floodColor="#2A190D"
                              floodOpacity="0.4"
                            />
                          </filter>
                        </defs>
                        <g filter="url(#steamedFinishShadow)">
                          {/* 與蒸前完全一致的同款竹葉墊（尺寸、角度、葉形收束於竹蒸籠內） */}
                          {renderSteamerLeafPad(true)}
                          {/* 蒸熟後晶亮微透的米食成品（穩妥置於竹葉中央，與蒸籠比例和諧） */}
                          <image
                            href={finishedCakeImg}
                            x={baseId === 'honggui' ? 66 : 60}
                            y={baseId === 'honggui' ? 78 : 76}
                            width={baseId === 'honggui' ? 148 : 160}
                            height="128"
                            preserveAspectRatio="xMidYMid meet"
                            style={{
                              filter:
                                'drop-shadow(0px 5px 5px rgba(34,20,10,0.34)) brightness(1.03) saturate(1.08) contrast(1.04)',
                            }}
                          />
                        </g>
                      </svg>
                    )}
                  </div>
                )}
              </div>

              {/* 台灣懷舊水墨手繪竹編蒸籠蓋（蒸炊時平穩蓋上 w-[64%] 前景竹蒸籠，掀蓋時輕盈向上淡出） */}
              <div
                aria-hidden="true"
                className={`absolute z-20 w-[65%] aspect-square flex items-center justify-center pointer-events-none transition-all duration-700 ease-out ${
                  isActivelySteaming
                    ? 'opacity-100 scale-100'
                    : stage === 4
                      ? 'opacity-0 -translate-y-12 scale-105'
                      : 'opacity-0 -translate-y-8 scale-95'
                }`}
                style={{
                  left: '50.2%',
                  top: '51.5%',
                  transform: isActivelySteaming
                    ? 'translate(-50%, -50%)'
                    : stage === 4
                      ? 'translate(-50%, calc(-50% - 44px)) scale(1.04)'
                      : 'translate(-50%, calc(-50% - 28px)) scale(0.95)',
                }}
              >
                <img
                  src={ASSETS.caibaoSteamerLidInk}
                  alt="手繪台灣懷舊水墨竹編蒸籠蓋"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-contain drop-shadow-[0_12px_18px_rgba(38,22,10,0.52)]"
                />
                {/* 籠緣文火進度細環 */}
                {isActivelySteaming && (
                  <svg
                    viewBox="0 0 220 220"
                    className="absolute inset-0 w-full h-full pointer-events-none"
                  >
                    <ellipse
                      cx="110"
                      cy="104"
                      rx="102"
                      ry="82"
                      fill="none"
                      stroke="#D88428"
                      strokeWidth="3.4"
                      strokeLinecap="round"
                      strokeDasharray={580}
                      strokeDashoffset={580 * (1 - steamProgress / 100)}
                      opacity="0.92"
                    />
                  </svg>
                )}
              </div>

              {/* 塑形／戳破氣泡情境小字簽（置於右下角，清晰不壓迫竹蒸籠畫面） */}
              {isShapeStage && !shapeCompleted && (
                <div
                  aria-hidden="true"
                  className="absolute bottom-2.5 right-2.5 z-20 px-2.5 py-1 bg-[#FAF3E4]/92 border border-[#8E3B2B]/40 text-[#6F2B1E] font-serif-tc text-[10.5px] font-bold tracking-[0.12em] shadow-xs pointer-events-none"
                >
                  {baseId === 'honggui'
                    ? `點擊木模按壓（${moldPresses}/3）`
                    : baseId === 'shuiban'
                      ? `點擊戳破氣泡（${poppedBubbles.length}/${SHUIBAN_BUBBLES.length}）`
                      : `點選收口褶紋（${pinchedNodes.length}/5）`}
                </div>
              )}

              {/* 蒸炊中或剛出爐時的擬真層疊蒸籠白煙（多層柔霧蒸氣團＋緩緩飄散的熱氣流） */}
              {(isActivelySteaming || stage === 4) && (
                <div
                  aria-hidden="true"
                  className="absolute z-30 pointer-events-none flex items-center justify-center w-[78%] h-[76%]"
                  style={{ left: '50.2%', top: '34%', transform: 'translate(-50%, -50%)' }}
                >
                  <svg className="w-full h-full overflow-visible" viewBox="0 0 260 220" fill="none">
                    <defs>
                      <filter id="realSteamSoftBlur" x="-35%" y="-35%" width="170%" height="170%">
                        <feGaussianBlur stdDeviation="8.5" />
                      </filter>
                      <filter id="realSteamWispBlur" x="-25%" y="-25%" width="150%" height="150%">
                        <feGaussianBlur stdDeviation="4.5" />
                      </filter>
                      <radialGradient id="steamCloudGrad" cx="50%" cy="48%" r="50%">
                        <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.88" />
                        <stop offset="48%" stopColor="#FAF5EA" stopOpacity="0.48" />
                        <stop offset="100%" stopColor="#F5ECD9" stopOpacity="0" />
                      </radialGradient>
                      <radialGradient id="steamCoreGrad" cx="50%" cy="50%" r="50%">
                        <stop offset="0%" stopColor="#FFFDF9" stopOpacity="0.78" />
                        <stop offset="55%" stopColor="#F4EBDA" stopOpacity="0.34" />
                        <stop offset="100%" stopColor="#F4EBDA" stopOpacity="0" />
                      </radialGradient>
                    </defs>

                    {/* 籠緣瀰漫的溫潤底層蒸氣霧團 */}
                    <g filter="url(#realSteamSoftBlur)">
                      <ellipse
                        cx="130"
                        cy="160"
                        rx="64"
                        ry="24"
                        fill="url(#steamCoreGrad)"
                        className="animate-steam-billow-center"
                        style={{ animationDuration: '3.2s', animationDelay: '0s' }}
                      />
                      <ellipse
                        cx="94"
                        cy="154"
                        rx="48"
                        ry="22"
                        fill="url(#steamCloudGrad)"
                        className="animate-steam-billow-left"
                        style={{ animationDuration: '3.8s', animationDelay: '0.45s' }}
                      />
                      <ellipse
                        cx="166"
                        cy="154"
                        rx="48"
                        ry="22"
                        fill="url(#steamCloudGrad)"
                        className="animate-steam-billow-right"
                        style={{ animationDuration: '3.6s', animationDelay: '0.9s' }}
                      />
                      <ellipse
                        cx="126"
                        cy="144"
                        rx="54"
                        ry="26"
                        fill="url(#steamCloudGrad)"
                        className="animate-steam-billow-center"
                        style={{ animationDuration: '4.1s', animationDelay: '1.5s' }}
                      />
                      <ellipse
                        cx="84"
                        cy="146"
                        rx="38"
                        ry="20"
                        fill="url(#steamCoreGrad)"
                        className="animate-steam-billow-left"
                        style={{ animationDuration: '3.5s', animationDelay: '2.05s' }}
                      />
                      <ellipse
                        cx="176"
                        cy="146"
                        rx="38"
                        ry="20"
                        fill="url(#steamCoreGrad)"
                        className="animate-steam-billow-right"
                        style={{ animationDuration: '3.9s', animationDelay: '2.45s' }}
                      />
                    </g>

                    {/* 中高層柔化捲曲蒸氣絲（隨熱對流緩緩上升擴散） */}
                    <g filter="url(#realSteamWispBlur)">
                      <path
                        d="M96 164 C78 134, 110 108, 88 72 C74 50, 96 28, 86 10"
                        stroke="rgba(255, 253, 248, 0.72)"
                        strokeWidth="12"
                        strokeLinecap="round"
                        className="animate-steam-billow-left"
                        style={{ animationDuration: '3.7s', animationDelay: '0.2s' }}
                      />
                      <path
                        d="M132 168 C152 132, 114 102, 136 64 C148 40, 124 20, 134 4"
                        stroke="rgba(255, 252, 245, 0.78)"
                        strokeWidth="14"
                        strokeLinecap="round"
                        className="animate-steam-billow-center"
                        style={{ animationDuration: '3.4s', animationDelay: '1.05s' }}
                      />
                      <path
                        d="M168 162 C184 134, 154 106, 174 70 C186 48, 166 26, 178 10"
                        stroke="rgba(255, 253, 248, 0.68)"
                        strokeWidth="11"
                        strokeLinecap="round"
                        className="animate-steam-billow-right"
                        style={{ animationDuration: '4.0s', animationDelay: '1.85s' }}
                      />
                    </g>
                  </svg>
                </div>
              )}

              {/* 蒸熟前狀態小簽：明確標示「先墊竹葉 → 再入蒸籠 → 蒸熟前粉霧生坯」 */}
              {((stage === 2 && baseId !== 'shuiban' && shapeCompleted) ||
                (stage === 3 && !isActivelySteaming)) && (
                <div
                  aria-hidden="true"
                  className="absolute top-3 right-3 z-20 px-2.5 py-1 bg-[#FAF3E4]/92 border border-[#6E4D2D]/40 text-[#5A422C] font-serif-tc text-[10.5px] font-medium tracking-[0.14em] shadow-xs pointer-events-none"
                >
                  {baseId === 'shuiban'
                    ? stage === 3 && steamState === 'in_steamer'
                      ? '已入蒸籠 · 生米漿未凝型'
                      : '蒸熟前 · 生米漿未凝型'
                    : stage === 3 && steamState === 'need_leaf'
                      ? '步驟一 · 請先放上竹葉'
                      : stage === 3 && steamState === 'leaf_placed'
                        ? '已墊竹葉 · 準備拿出蒸籠'
                        : stage === 3 && steamState === 'in_steamer'
                          ? '已入蒸籠 · 蒸熟前粉霧生坯'
                          : '蒸熟前 · 粉霧生坯'}
                </div>
              )}

              {/* 蒸炊中火候詩意小簽（顯示於畫布右上） */}
              {isActivelySteaming && (
                <div
                  aria-hidden="true"
                  className="absolute top-3 right-3 z-20 px-2.5 py-1 bg-[#2D1F15]/82 border border-[#E5B877]/45 text-[#FBF2E0] font-serif-tc text-[10.5px] tracking-[0.16em] shadow-xs pointer-events-none"
                >
                  {steamPoemLabel}
                </div>
              )}

              {/* 圖片內直接操作提示與器物互動熱區（整個製作流程皆於畫布內完成，畫布外無操作按鍵） */}
              {/* 步驟 0：初次進入時於圖內提示直接按住或輕點揉捏／攪拌 */}
              {stage === 0 && kneadProgress < 25 && (
                <div
                  aria-hidden="true"
                  className="absolute top-3 left-1/2 -translate-x-1/2 z-30 px-3 py-1 bg-[#FAF3E4]/94 border border-[#4A6352]/45 text-[#2E4637] font-serif-tc text-[11px] font-bold tracking-[0.14em] shadow-xs pointer-events-none whitespace-nowrap"
                >
                  {baseId === 'shuiban'
                    ? '直接在碗中按住畫圓或輕點攪勻米漿'
                    : '直接在米糰上按住來回揉捏或輕點展薄'}
                </div>
              )}

              {/* 放料階段：選好至少 1 款配料後，於畫布內右下角浮現直接互動提示 */}
              {isFillingStage && selectedFillings.length >= 1 && (
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playPageTurn();
                    if (baseId === 'shuiban') {
                      setSteamState('leaf_placed');
                      setStage(3);
                    } else {
                      setStage(2);
                    }
                  }}
                  className="absolute bottom-3 right-3 z-30 px-3.5 py-2 bg-[#A34232]/95 hover:bg-[#823023] text-[#FAF5E8] border border-[#FAF5E8]/60 font-serif-tc text-xs font-bold tracking-[0.14em] shadow-[0_8px_18px_-6px_rgba(48,22,12,0.55)] cursor-pointer transition-transform hover:scale-[1.03] active:scale-[0.98]"
                >
                  {baseId === 'shuiban'
                    ? '點此碗米漿・準備入籠 →'
                    : baseId === 'honggui'
                      ? '點此薄米皮・壓印木模 →'
                      : '點此薄米皮・捏合收口 →'}
                </button>
              )}

              {/* 步驟 3-1：畫布內右下角可點擊「清香竹葉」器物直接墊底 */}
              {stage === 3 && steamState === 'need_leaf' && baseId !== 'shuiban' && (
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playLeafRustle();
                    setSteamState('leaf_placed');
                  }}
                  aria-label="點擊案頭清香竹葉墊底"
                  className="group absolute bottom-4 right-4 z-30 flex flex-col items-center gap-1 p-2 bg-[#FAF4E6]/92 hover:bg-[#FFFDF8] border-2 border-[#4A6352] shadow-[0_10px_22px_-6px_rgba(32,48,38,0.45)] cursor-pointer transition-all hover:scale-105 active:scale-95"
                >
                  <img
                    src={ASSETS.caibaoLeafShared}
                    alt="清香竹葉"
                    referrerPolicy="no-referrer"
                    draggable={false}
                    className="w-16 h-12 object-contain group-hover:-rotate-6 transition-transform"
                  />
                  <span className="font-serif-tc text-[11px] font-bold text-[#2F4A39] tracking-[0.14em] whitespace-nowrap">
                    點竹葉・墊底
                  </span>
                </button>
              )}

              {/* 步驟 3-2：畫布內右上側可點擊「竹編蒸籠」器物直接放入生坯／米漿碗 */}
              {stage === 3 && steamState === 'leaf_placed' && (
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playBambooSteamerPlace();
                    setSteamState('in_steamer');
                  }}
                  aria-label="點擊竹編蒸籠將米食放入籠中"
                  className="group absolute bottom-4 right-4 z-30 flex flex-col items-center gap-1 p-2 bg-[#FAF4E6]/94 hover:bg-[#FFFDF8] border-2 border-[#C67622] shadow-[0_10px_22px_-6px_rgba(92,52,16,0.45)] cursor-pointer transition-all hover:scale-105 active:scale-95"
                >
                  <img
                    src={ASSETS.caibaoSteamerBaseInk}
                    alt="竹編蒸籠"
                    referrerPolicy="no-referrer"
                    draggable={false}
                    className="w-16 h-12 object-contain group-hover:scale-105 transition-transform"
                  />
                  <span className="font-serif-tc text-[11px] font-bold text-[#8E4F12] tracking-[0.14em] whitespace-nowrap">
                    {baseId === 'shuiban' ? '點蒸籠・放入瓷碗' : '點蒸籠・放入生坯'}
                  </span>
                </button>
              )}

              {/* 步驟 3-3：畫布內上方可點擊「竹編蒸籠蓋」直接蓋上開蒸 */}
              {stage === 3 && steamState === 'in_steamer' && (
                <button
                  type="button"
                  onClick={handleStartSteaming}
                  aria-label="點擊竹蒸籠蓋，蓋上文火慢蒸"
                  className="group absolute top-4 left-1/2 -translate-x-1/2 z-30 flex items-center gap-2.5 pl-2.5 pr-4 py-2 bg-[#FAF4E6]/95 hover:bg-[#FFFDF8] border-2 border-[#A34232] shadow-[0_12px_26px_-6px_rgba(142,48,32,0.45)] cursor-pointer transition-all hover:scale-105 active:scale-95"
                >
                  <img
                    src={ASSETS.caibaoSteamerLidInk}
                    alt="竹編蒸籠蓋"
                    referrerPolicy="no-referrer"
                    draggable={false}
                    className="w-12 h-10 object-contain group-hover:translate-y-0.5 transition-transform"
                  />
                  <span className="text-left">
                    <span className="block font-serif-tc text-xs font-black text-[#A34232] tracking-[0.14em] whitespace-nowrap">
                      點籠蓋・蓋上慢蒸
                    </span>
                    <span className="block font-serif-tc text-[10px] text-[#5B4534] whitespace-nowrap">
                      合籠引文火炊蒸
                    </span>
                  </span>
                </button>
              )}

              {/* 步驟 3-4：蒸炊中可直接點擊左上紅磚柴灶爐火添柴加速 */}
              {stage === 3 && steamState === 'steaming' && (
                <button
                  type="button"
                  onClick={handleStokeFire}
                  aria-label="點擊紅磚柴灶添柴加速蒸熟"
                  className="group absolute top-[26%] left-3.5 z-30 flex items-center gap-1.5 px-3 py-1.5 bg-[#2F1D11]/88 hover:bg-[#A34232] text-[#FDEED5] border border-[#EAB56B]/75 shadow-[0_8px_18px_-4px_rgba(40,18,6,0.55)] cursor-pointer transition-all hover:scale-105 active:scale-95"
                >
                  <Flame className="w-3.5 h-3.5 text-[#F6B254] group-hover:text-[#FFF2D4] animate-pulse shrink-0" />
                  <span className="font-serif-tc text-[11px] font-bold tracking-[0.12em] whitespace-nowrap">
                    點柴灶添火（{Math.round(steamProgress)}%）
                  </span>
                </button>
              )}

              {/* 出爐完成：右上角文藝硃砂紅印「手路已成」與「蒸熟後」狀態標示 */}
              {stage === 4 && (
                <>
                  <div
                    aria-hidden="true"
                    className="absolute top-3.5 left-3 z-20 px-2.5 py-1 bg-[#394A42]/92 border border-[#D9C092]/55 text-[#FAF3E4] font-serif-tc text-[10.5px] font-medium tracking-[0.14em] shadow-xs pointer-events-none"
                  >
                    {baseId === 'shuiban'
                      ? '蒸熟後 · 凝型小酒窩'
                      : '蒸熟後 · 晶亮彈潤'}
                  </div>
                  <div
                    aria-hidden="true"
                    className="absolute top-3.5 right-3.5 z-20 px-1.5 py-2 border border-[#A34232]/85 bg-[#FAF4E8]/94 text-[#A34232] font-serif-tc text-[10px] font-bold tracking-[0.22em] shadow-xs animate-stamp-plate"
                    style={{ writingMode: 'vertical-rl' }}
                  >
                    手路已成
                  </div>
                </>
              )}
            </div>

            {/* 畫布下方純閱讀式進度箋（製作階段 0–3 無操作按鍵，所有手作皆在上方圖片中直接進行） */}
            <div className="mt-3.5 w-full max-w-[388px] p-3 bg-[#F6EFE0]/88 border border-[#6E4D2D]/25 shadow-[inset_0_1px_0_rgba(255,252,244,0.8)] space-y-2">
              {stage === 0 && (
                <>
                  <div className="flex items-center justify-between text-xs font-serif-tc text-[#5A4B3D] tabular-nums">
                    <span>
                      {kneadProgress >= 100
                        ? baseId === 'shuiban'
                          ? '米漿已滑順・自動進入戳破氣泡…'
                          : '米皮已展薄・自動進入挑選配料…'
                        : baseId === 'shuiban'
                          ? '請直接於上方青花碗中畫圓或輕點攪勻米漿'
                          : '請直接於上方生米糰上按住揉捏或輕點展薄'}
                    </span>
                    <span className="font-bold text-[#395142] shrink-0 ml-2">
                      {Math.round(kneadProgress)}%
                    </span>
                  </div>
                  <div className="h-[4px] bg-[#593E2B]/15 overflow-hidden">
                    <div
                      className="h-full bg-[#4A6352] transition-all duration-150"
                      style={{ width: `${kneadProgress}%` }}
                    />
                  </div>
                </>
              )}

              {isFillingStage && (
                <p className="text-xs font-serif-tc text-[#5A4B3D] text-center leading-relaxed">
                  {selectedFillings.length >= 1
                    ? baseId === 'shuiban'
                      ? `已加入 ${selectedFillings.length} 款佐料——直接點擊上方圖片中的青花瓷碗即可準備入籠蒸炊。`
                      : `已加入 ${selectedFillings.length} 款配料——直接點擊上方圖片中的薄米皮即可進入塑形。`
                    : '請點選右側配料自由加入案頭米食（至少 1 款）。'}
                </p>
              )}

              {isShapeStage && (
                <p className="text-xs font-serif-tc text-[#5A4B3D] text-center leading-relaxed">
                  {shapeCompleted
                    ? baseId === 'shuiban'
                      ? '氣泡已除盡・自動切入挑選佐料…'
                      : '塑形完成・自動切入墊葉與入蒸…'
                    : baseId === 'honggui'
                      ? `直接點擊上方雕刻木模按壓成形（${moldPresses}/3）`
                      : baseId === 'shuiban'
                        ? `直接點擊上方米漿表面氣泡逐顆戳破（${poppedBubbles.length}/${SHUIBAN_BUBBLES.length}）`
                        : `直接點擊上方 5 處收口點捏合豬籠褶紋（${pinchedNodes.length}/5）`}
                </p>
              )}

              {stage === 3 && (
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs font-serif-tc text-[#5A4B3D] tabular-nums">
                    <span>
                      {steamState === 'need_leaf'
                        ? '點擊上方圖中右下角「竹葉」墊底'
                        : steamState === 'leaf_placed'
                          ? '點擊上方圖中「竹蒸籠」放入米食'
                          : steamState === 'in_steamer'
                            ? '點擊上方圖中「竹籠蓋」蓋上開蒸'
                            : steamState === 'steaming'
                              ? `${steamPoemLabel}（可點左上柴灶添火）`
                              : '火候圓滿・自動掀蓋出爐…'}
                    </span>
                    {(steamState === 'steaming' || steamState === 'ready') && (
                      <span className="font-bold text-[#A34232] shrink-0 ml-2">
                        {Math.round(steamProgress)}%
                      </span>
                    )}
                  </div>
                  {(steamState === 'steaming' || steamState === 'ready') && (
                    <div className="h-[4px] bg-[#593E2B]/15 overflow-hidden">
                      <div
                        className="h-full bg-[#C67622] transition-all duration-150"
                        style={{ width: `${steamProgress}%` }}
                      />
                    </div>
                  )}
                </div>
              )}

              {stage === 4 && (
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playPageTurn();
                    const nextIdx =
                      (RICE_CAKE_BASES.findIndex((b) => b.id === baseId) + 1) %
                      RICE_CAKE_BASES.length;
                    resetWorkshop(RICE_CAKE_BASES[nextIdx].id);
                  }}
                  className="w-full py-2.5 border border-[#593E2B]/35 bg-[#FAF5E8] hover:bg-[#EFE4CE] text-[#352315] text-xs font-serif-tc font-bold tracking-[0.14em] inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  換一款米皮再製一顆客家米食
                </button>
              )}
            </div>
          </div>

          {/* 右側：四道工序引導、自選餡料盤與豬籠粄／米食文化手記 */}
          <div className="lg:col-span-6 space-y-5">
            {/* 四步工序進度細條 */}
            <div className="grid grid-cols-4 gap-2">
              {craftStepsMeta.map((step) => {
                const done = stage > step.idx;
                const current = stage === step.idx;
                return (
                  <div
                    key={step.idx}
                    className={`py-2 px-1.5 border text-center transition-colors ${
                      done
                        ? 'border-[#4A6352] bg-[#4A6352] text-[#F7F3EA]'
                        : current
                          ? 'border-[#C67622] bg-[#FAF3E6] text-[#2C3332]'
                          : 'border-[#593E2B]/18 bg-[#F4ECE0]/55 text-[#7A6F63]'
                    }`}
                  >
                    <p className="text-[10px] font-serif-tc tracking-widest opacity-80">
                      工序{step.num}
                    </p>
                    <p className="font-serif-tc text-xs font-bold mt-0.5 whitespace-nowrap">
                      {step.label}
                    </p>
                  </div>
                );
              })}
            </div>

            {/* 自選客家餡料盤（白米／艾草／紅龜於工序 1；水粄於戳破氣泡後的工序 2） */}
            {isFillingStage ? (
              <div className="p-5 bg-[#F8F3E8] border border-[#593E2B]/22 space-y-3.5">
                <div className="flex items-baseline justify-between gap-2">
                  <h5 className="font-serif-tc text-base font-bold text-[#2C3332]">
                    自選客家配料（已加入 {selectedFillings.length}/4）
                  </h5>
                  <span className="text-[11px] text-[#6A5A4A]">親手點選加入案頭米食</span>
                </div>
                <div className="grid grid-cols-2 gap-2.5">
                  {FILLING_OPTIONS.map((item) => {
                    const picked = selectedFillings.includes(item.id);
                    const isRecommended = activeBase.recommendedFillings.includes(
                      item.id
                    );
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => toggleFilling(item.id)}
                        className={`p-3 text-left border transition-all cursor-pointer ${
                          picked
                            ? 'border-[#C67622] bg-[#C67622]/10 shadow-xs'
                            : 'border-[#593E2B]/20 bg-[#FCF9F2] hover:bg-[#F1E7D6]'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="inline-flex items-center gap-1.5 font-serif-tc font-bold text-xs sm:text-sm text-[#2C3332]">
                            <span
                              className="w-2.5 h-2.5 rounded-full shrink-0"
                              style={{ backgroundColor: item.dotColor }}
                            />
                            {item.name}
                          </span>
                          <span className="text-[10px] text-[#8A5A2B]">
                            {picked ? '已加入' : isRecommended ? '經典配' : item.flavor}
                          </span>
                        </div>
                        <p className="text-[11px] text-[#66594C] mt-1 leading-snug">
                          {item.note}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>
            ) : (
              /* 工序文化手記與即時步驟說明 */
              <div className="p-5 bg-[#F8F3E8] border border-[#593E2B]/22 space-y-3">
                <p className="text-xs font-serif-tc tracking-[0.2em] text-[#C67622] font-semibold">
                  {stage === 4
                    ? `出爐手記 · ${activeBase.cakeName}`
                    : `北埔米食手記 · ${activeBase.cakeName}`}
                </p>
                <h5 className="font-serif-tc text-lg font-bold text-[#2C3332]">
                  {stage === 4
                    ? `你的手作「${activeBase.cakeName}」熱騰騰出爐了！`
                    : activeBase.originStoryTitle}
                </h5>
                <p className="text-sm text-[#3E352D] leading-relaxed">
                  {stage === 4
                    ? `你選用${activeBase.name}，細心搭配「${selectedFillingNames}」以文火慢炊。掀開竹籠瞬間，淡雅米香與山城歲時的溫潤人情撲面而來。`
                    : activeBase.originStoryBody}
                </p>

                <div className="pt-3 border-t border-[#593E2B]/15 text-xs text-[#4A6352] leading-relaxed flex items-start gap-2">
                  <Utensils className="w-3.5 h-3.5 mt-0.5 shrink-0" />
                  <span>
                    {stage === 0 &&
                      (baseId === 'shuiban'
                        ? '操作提示：直接在青花瓷碗裡畫圓攪拌，將純在來米漿調至均勻滑順。'
                        : '操作提示：用滑鼠或手指在米糰上來回揉壓，感受將「粄脆」揉成柔韌圓皮的手感。')}
                    {isShapeStage && `操作提示：${activeBase.shapeHint}`}
                    {stage === 3 &&
                      (baseId === 'shuiban'
                        ? '操作提示：先拿出竹蒸籠放入青花米漿碗，再蓋上籠蓋文火蒸至碗心凝出小酒窩。'
                        : '操作提示：先在生坯底下墊上清香竹葉防沾黏，再拿出竹蒸籠放入生坯並蓋蓋文火蒸熟。')}
                    {stage === 4 &&
                      `風味筆記：${activeBase.poeticNote}。不妨切換上方的紅龜粄或傳統水粄，體驗不同客家米食工藝！`}
                  </span>
                </div>
              </div>
            )}

            {/* 豬籠粄與龍瑛宗庶民生活文學呼應卡 */}
            <div className="p-4 bg-[#394A42] text-[#F5EFE3] text-xs sm:text-sm leading-relaxed space-y-1">
              <p className="font-serif-tc font-bold text-[#E5C898] tracking-wider">
                文學與風土註記
              </p>
              <p>
                從日常的豬籠粄、清晨的水粄到節慶的紅龜粄，客家米食將山城的稻作與家族記憶揉進掌心，正如龍瑛宗筆下細細描摹的北埔庶民日常，樸實而長久留香。
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 貳、老舖木牌點單：北埔客家米食票選 */}
      <section className="xuan-paper archive-frame p-5 sm:p-8 space-y-5 bg-[#FAF5EA]/95 border border-[#6E4E2E]/25">
        <div className="flex flex-wrap items-end justify-between gap-2 pb-3.5 border-b border-[#6E4E2E]/18">
          <div>
            <p className="text-[11px] tracking-[0.26em] text-[#7D5830] font-serif-tc">
              老舖掛牆木牌 · 山城味覺點單簿
            </p>
            <h4 className="font-serif-tc text-xl font-bold text-[#2C241E] mt-0.5 tracking-wide">
              貳、北埔客家米食票選：今日最想點哪一道？
            </h4>
            <p className="text-xs text-[#645344] mt-0.5">
              像在老菜包舖仰望牆上木牌般細讀風味，為你心儀的北埔米食蓋下一票。
            </p>
          </div>
          {votedRiceCakeId && (
            <span className="text-xs text-[#9E3B2B] font-serif-tc font-medium tracking-wider">
              已點選一味 · 可隨時改選
            </span>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {HAKKA_RICE_CAKES.map((cake, idx) => {
            const isVoted = votedRiceCakeId === cake.id;
            const votes = cake.baseVotes + (isVoted ? 1 : 0);
            const pct = Math.round((votes / totalVotes) * 100);
            const plaqueNo = ['壹', '貳', '參', '肆'][idx];

            return (
              <button
                key={cake.id}
                type="button"
                onClick={() => handleVote(cake.id)}
                className={`p-4 text-left border transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C67622] ${
                  isVoted
                    ? 'border-[#9F5C24] bg-[#FFFDF7] shadow-[0_8px_20px_-12px_rgba(90,61,40,0.35)]'
                    : 'border-[#7D5830]/22 bg-[#F7F0E2] hover:bg-[#EFE5D1]'
                }`}
              >
                <div className="flex items-start gap-3.5">
                  {/* 老店木質點單號牌 */}
                  <span
                    className={`w-8 h-11 shrink-0 border flex flex-col items-center justify-center font-serif-tc text-xs font-bold leading-none ${
                      isVoted
                        ? 'border-[#9F5C24] bg-[#5A3D28] text-[#FAF3E6]'
                        : 'border-[#7D5830]/35 bg-[#EFE4CE] text-[#5A3D28]'
                    }`}
                  >
                    <span className="text-[9px] opacity-70 mb-0.5">味</span>
                    <span>{plaqueNo}</span>
                  </span>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="flex flex-wrap items-baseline gap-2">
                          <span className="font-serif-tc font-bold text-base text-[#2C241E] tracking-wide">
                            {cake.name}
                          </span>
                          <span className="text-[11px] text-[#7D5830] font-serif-tc">
                            {cake.alias} · {cake.flavorTag}
                          </span>
                        </div>
                        <p className="text-xs text-[#5B4C3E] mt-1.5 leading-relaxed">
                          {cake.desc}
                        </p>
                      </div>
                      <span
                        className={`shrink-0 inline-flex items-center gap-1 text-xs font-serif-tc font-medium ${
                          isVoted ? 'text-[#9E3B2B]' : 'text-[#6D5A47]'
                        }`}
                      >
                        <ThumbsUp className="w-3.5 h-3.5" />
                        {isVoted ? '已點' : '點選'}
                      </span>
                    </div>

                    {votedRiceCakeId && (
                      <div className="mt-3 pt-2.5 border-t border-[#7D5830]/15">
                        <div className="flex items-center justify-between text-[11px] font-serif-tc text-[#5E4A38] tabular-nums mb-1">
                          <span>旅人點單人氣</span>
                          <span>{pct}%</span>
                        </div>
                        <div className="h-1.5 bg-[#E6D9C0] overflow-hidden">
                          <div
                            className={`h-full transition-all duration-500 ${
                              isVoted ? 'bg-[#C67622]' : 'bg-[#4A6352]/70'
                            }`}
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* 參、老舖紀念小誌：台灣懷舊水墨工筆手繪翻面和紙貼紙簿（離型紙貼紙頁 × 模切厚白邊捲角質感） */}
      <section className="xuan-paper-warm border border-[#6E4E2E]/32 p-4 sm:p-7 space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-3 pb-3.5 border-b border-[#6E4E2E]/18">
          <div>
            <p className="text-[11px] tracking-[0.26em] text-[#9E3B2B] font-serif-tc font-medium">
              菜包老舖限定贈禮 · 台灣懷舊工筆水墨和紙貼紙組
            </p>
            <h4 className="font-serif-tc text-xl font-bold text-[#2C241E] mt-0.5 tracking-wide">
              參、客家飲食文化水墨貼紙簿（共六款）
            </h4>
            <p className="text-xs text-[#645344] mt-0.5 font-serif-tc">
              每張皆為模切白邊和紙貼紙造型，輕觸貼紙即可翻起查看印於離型背紙上的客庄米食風土介紹。
            </p>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-xs font-serif-tc text-[#6A5745] tabular-nums whitespace-nowrap">
              已翻閱 {flippedStickerIds.length} / {HAKKA_CULTURE_STICKERS.length} 款
            </span>
            <button
              type="button"
              onClick={handleToggleAllStickers}
              className="px-3.5 py-1.5 text-xs font-serif-tc font-bold text-[#593E2B] bg-[#FAF4E8] hover:bg-[#EFE3CA] border border-[#6E4E2E]/35 cursor-pointer transition-colors whitespace-nowrap"
            >
              {allStickersFlipped ? '全部貼回正面 ↺' : '全部翻開看背紙 ↻'}
            </button>
          </div>
        </div>

        {/* 實體離型紙貼紙簿整頁畫板（吊卡封頭＋虛線撕裂孔＋微點紋離型紙底板） */}
        <div
          className="relative rounded-2xl border-2 border-[#C8B99D] bg-[#E8E2D2] shadow-[inset_0_1px_0_rgba(255,255,255,0.75),0_14px_30px_-18px_rgba(53,35,21,0.35)] overflow-hidden"
          style={{
            backgroundImage:
              'radial-gradient(rgba(122, 102, 76, 0.22) 1px, transparent 1px)',
            backgroundSize: '18px 18px',
          }}
        >
          {/* 頂部實體貼紙包吊卡封頭（含橢圓吊孔與虛線撕口） */}
          <div className="relative bg-[#F5EFE0]/95 px-5 pt-4 pb-3.5 border-b-2 border-dashed border-[#B7A585]/80 flex flex-col sm:flex-row items-center justify-between gap-2">
            {/* 中央實體吊掛孔 */}
            <span
              aria-hidden="true"
              className="w-12 h-3 rounded-full bg-[#DCD4C2] border border-[#B5A486] shadow-[inset_0_2px_4px_rgba(68,50,30,0.28)] sm:absolute sm:left-1/2 sm:-translate-x-1/2 sm:top-2.5"
            />
            <div className="flex items-center gap-2 text-[11px] font-serif-tc tracking-[0.2em] text-[#5D4B3A] pt-1 sm:pt-3">
              <span className="font-bold text-[#9E3B2B]">北埔鄒記老舖</span>
              <span aria-hidden="true">·</span>
              <span>模切和紙貼紙頁 NO.04</span>
            </div>
            <div className="flex items-center gap-2 text-[10.5px] font-mono tracking-[0.16em] text-[#6F5E4B] sm:pt-3">
              <span>DIE-CUT WASHI STICKERS</span>
              <span aria-hidden="true">·</span>
              <span>6 PCS</span>
            </div>
          </div>

          {/* 貼紙頁內部：六款去背模切輪廓和紙貼紙（無長方形外框，文字排印於貼紙底下的離型紙空白處） */}
          <div className="px-5 py-7 sm:px-9 sm:py-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-10 sm:gap-y-12">
            {HAKKA_CULTURE_STICKERS.map((sticker, idx) => {
              const isFlipped = flippedStickerIds.includes(sticker.id);
              return (
                <div
                  key={sticker.id}
                  className="flex flex-col items-center text-center"
                >
                  {/* 上方：純去背模切貼紙本身（完全無長方形外框） */}
                  <button
                    type="button"
                    aria-pressed={isFlipped}
                    aria-label={`${sticker.title}去背和紙貼紙，${isFlipped ? '目前顯示風土故事，點擊回到貼紙正面' : '點擊掀開閱讀客庄風土介紹'}`}
                    onClick={() => toggleStickerFlip(sticker.id)}
                    className="group relative w-full max-w-[240px] h-[208px] sm:h-[224px] flex items-center justify-center cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C67622]/70 rounded-full"
                  >
                    {!isFlipped ? (
                      <div
                        className={`relative w-full h-full flex items-center justify-center transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${sticker.tiltClass} group-hover:-translate-y-2 group-hover:rotate-0 group-hover:scale-[1.05]`}
                      >
                        <img
                          src={sticker.image}
                          alt={`${sticker.title}台灣懷舊工筆水墨去背模切貼紙`}
                          referrerPolicy="no-referrer"
                          draggable={false}
                          className="max-w-[96%] max-h-[96%] w-auto h-auto object-contain select-none drop-shadow-[0_8px_12px_rgba(53,35,21,0.28)] group-hover:drop-shadow-[0_16px_20px_rgba(53,35,21,0.34)] transition-all duration-300"
                        />
                      </div>
                    ) : (
                      /* 翻開檢視模式：直接於原位柔和呈現離型紙手札風土介紹（無死板硬框） */
                      <div className="relative w-full h-full flex flex-col items-center justify-center px-2 py-1 animate-page-enter">
                        <img
                          src={sticker.image}
                          alt=""
                          aria-hidden="true"
                          referrerPolicy="no-referrer"
                          className="absolute inset-0 m-auto max-w-[82%] max-h-[82%] object-contain opacity-[0.14] pointer-events-none select-none"
                        />
                        <div className="relative z-10 space-y-2 text-left bg-[#FAF4E5]/86 backdrop-blur-[2px] px-4 py-3.5 rounded-2xl shadow-[0_8px_20px_-10px_rgba(53,35,21,0.26)]">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-[10px] tracking-[0.2em] text-[#9E3B2B] font-serif-tc font-bold">
                              貼紙小誌 · #0{idx + 1}
                            </span>
                            <span className="w-5 h-5 border border-[#A34232]/85 text-[#A34232] font-serif-tc text-[10px] font-bold flex items-center justify-center bg-[#FFFDF7]">
                              {sticker.seal}
                            </span>
                          </div>
                          <p className="font-serif-tc text-xs text-[#35261A] leading-relaxed">
                            {sticker.cultureNote}
                          </p>
                          <p className="text-[11px] text-[#3E5847] font-serif-tc leading-snug pt-1 border-t border-[#593E2B]/15">
                            {sticker.pairingHint}
                          </p>
                        </div>
                      </div>
                    )}
                  </button>

                  {/* 貼紙底下的離型紙空白處：直接印製乾淨無框文字 */}
                  <div className="mt-3 px-2 space-y-1 max-w-[240px]">
                    <p className="text-[10.5px] tracking-[0.2em] text-[#7D664E] font-serif-tc">
                      0{idx + 1} · {sticker.category} · {sticker.hakkaTerm}
                    </p>
                    <div className="flex items-center justify-center gap-1.5">
                      <h5 className="font-serif-tc font-bold text-base sm:text-[17px] text-[#2C241E] tracking-widest">
                        {sticker.title}
                      </h5>
                      <span
                        aria-hidden="true"
                        className="w-4 h-4 border border-[#A34232]/80 text-[#A34232] font-serif-tc text-[9px] font-bold inline-flex items-center justify-center leading-none"
                      >
                        {sticker.seal}
                      </span>
                    </div>
                    <p className="text-xs text-[#5E4E3E] font-serif-tc leading-relaxed">
                      {sticker.sub}
                    </p>
                    <button
                      type="button"
                      onClick={() => toggleStickerFlip(sticker.id)}
                      className="pt-0.5 text-[11px] font-serif-tc font-bold tracking-[0.16em] text-[#9E3B2B] hover:text-[#782619] transition-colors cursor-pointer"
                    >
                      {isFlipped ? '回到去背貼紙 ↺' : '點選貼紙讀風土介紹 ↻'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* 關卡套印完成 */}
        <div className="pt-4 border-t border-[#593E2B]/20 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <SealStamp
              stationId={4}
              char="粄"
              label="第四版・鄒記菜包"
              unlocked={isCompleted}
              justStamped={justStamped}
              size="sm"
            />
            <p className="text-xs sm:text-sm text-[#593E2B] leading-relaxed">
              {canStamp
                ? '客家米食已熱騰騰出爐！點擊右側即可套印「橙色」石板老街與菜包蒸籠色版。'
                : '請先完成上方「揉糰調漿 → 加餡 → 塑形 → 墊葉入籠蒸熟出爐」手作體驗，掀開蒸籠後即可蓋章套印。'}
            </p>
          </div>
          <button
            type="button"
            disabled={!canStamp}
            onClick={handleFinishStation}
            className={`inline-flex items-center gap-1.5 px-6 py-2.5 font-serif-tc font-bold text-sm tracking-widest transition-colors shrink-0 whitespace-nowrap ${
              canStamp
                ? 'bg-[#C67622] hover:bg-[#A45F19] text-[#FAF5E8] cursor-pointer'
                : 'bg-[#D8D1C2] text-[#786A5B] border border-[#593E2B]/25 cursor-not-allowed'
            }`}
          >
            {canStamp ? (
              <>
                <CheckCircle2 className="w-4 h-4" />
                {isCompleted ? '已套印・返回地圖' : '套印並完成此關'}
              </>
            ) : (
              <>
                <Lock className="w-4 h-4" />
                請先完成菜包手作並出爐
              </>
            )}
          </button>
        </div>
      </section>
    </div>
  );
};
