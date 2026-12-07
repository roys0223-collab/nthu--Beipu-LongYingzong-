import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeftRight,
  CheckCircle2,
  ChevronRight,
  Clock,
  Compass,
  Film,
  Landmark,
  Lock,
  MoveHorizontal,
  Music,
  Pause,
  Play,
  RotateCcw,
  RotateCw,
  SkipBack,
  SkipForward,
  Sparkles,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { ASSETS } from '../../data/assets';
import { InkImage } from '../InkImage';
import { SealStamp } from '../SealStamp';
import { soundEngine } from '../../utils/sound';

interface Station5ArchitectureProps {
  isCompleted: boolean;
  onComplete: () => void;
}

type BuildingKey = 'jiang' | 'jinguangfu';
type FilmMode = 'all' | 'jinguangfu' | 'jiang';

interface FilmScene {
  id: string;
  group: 'jinguangfu' | 'jiang';
  actLabel: string;
  title: string;
  yearTag: string;
  image: string;
  objectPosition?: string;
  durationSec: number;
  narration: string;
  subline: string;
  panFrom: string;
  panTo: string;
}

interface ArchHotspot {
  id: string;
  numChar: string;
  title: string;
  subtitle: string;
  x: number;
  y: number;
  question: string;
  options: { label: string; isCorrect: boolean; feedback: string }[];
  story: string;
  literaryNote: string;
}

interface PactMatchItem {
  char: '金' | '廣' | '福';
  roleTag: string;
  correctMeaningId: string;
  revealNote: string;
}

const BUILDINGS: Record<
  BuildingKey,
  {
    name: string;
    eraTag: string;
    yearBadge: string;
    oldSrc: string;
    newSrc: string;
    panoramaSrc?: string;
    oldObjectPosition?: string;
    newObjectPosition?: string;
    summary: string;
    pastDesc: string;
    presentDesc: string;
    literaryLink: string;
  }
> = {
  jiang: {
    name: '姜阿新洋樓',
    eraTag: '洋樓風華・茶業興盛縮影',
    yearBadge: '1946–1949 興建・縣定古蹟',
    oldSrc: ASSETS.jiangMansionOld,
    newSrc: ASSETS.jiangMansionNew,
    panoramaSrc: ASSETS.jiangMansionPanorama,
    oldObjectPosition: 'object-[50%_46%]',
    summary:
      '由茶業鉅子姜阿新延請北埔在地匠師彭玉理監造，外觀以寄棟式紅瓦屋頂、淺灰白洗石子立面、二樓半圓形浮雕眉窗與突出式車寄門廊聞名，室內匯聚烏心石、台灣檜木與樟木精雕工藝，曾是「永光公司」款待各國茶商的風華客廳。',
    pastDesc:
      '黑白舊影紀錄了昔日庭園老樹斜映、洋樓初落成時的車寄門廊、鏤空花磚女兒牆、二樓半圓形浮雕眉窗與一樓凸窗，映照戰後初期北埔茶業外銷的黃金年代。',
    presentDesc:
      '歷經家族集資買回與細緻修復，淺灰白洗石子壁面、車寄門廊紅白方格地磚與仿石砌基座重現溫潤光彩；切換「全景實景」更可一覽洋樓紅瓦與鄰近傳統古厝燕尾脊比鄰而立的山城格局。',
    literaryLink:
      '透過洋樓映照的地方家族興衰與茶金浪潮，對照閱讀龍瑛宗〈黃家〉中的時代壓力與仕紳心境。（註：姜阿新洋樓並非〈黃家〉文本直接描寫之場景。）',
  },
  jinguangfu: {
    name: '金廣福公館',
    eraTag: '國定古蹟・道光開墾見證',
    yearBadge: '1835 道光十五年・國定古蹟',
    oldSrc: ASSETS.jinguangfuOld,
    newSrc: ASSETS.jinguangfuNew,
    oldObjectPosition: 'object-[50%_50%]',
    newObjectPosition: 'object-[50%_46%]',
    summary:
      '清道光十五年（1835）由淡水同知李嗣鄴促成，粵籍墾首姜秀鑾與閩籍林德修、周邦正合股設立的墾隘總部，是北埔開庄百年的歷史核心。',
    pastDesc:
      '黑白舊影中的素樸灰黑瓦、圓潤馬背山牆、凹壽門廳與左右白牆護龍，忠實留存了山城拓墾時期樸實堅固的辦事公館原貌。',
    presentDesc:
      '修繕保存後的金廣福公館完整保留上紅磚下青石砌門廳、溪谷卵石牆基與開闊的卵石前埕步道，步入其間即可感受跨族群共墾北埔的沉穩氣韻。',
    literaryLink:
      '從公館承載的百年土地拓墾與族群融合出發，更能立體體會北埔深厚的地方脈絡，作為閱讀〈黃家〉社會背景的歷史參照。（註：金廣福公館亦非〈黃家〉文本直接出現的地點。）',
  },
};

// 雙古蹟紀實微電影分鏡腳本（約 48 秒完整版，可分篇或逐幕觀賞）
const FILM_SCENES: FilmScene[] = [
  {
    id: 'scene-1',
    group: 'jinguangfu',
    actLabel: '第一幕 · 一巷百年',
    title: '山城微霧裡，兩座屋簷隔巷相望',
    yearTag: '1835 — 1949 · 北埔老街中正路與廟前街口',
    image: ASSETS.archTwinHeritageInk,
    durationSec: 8,
    narration:
      '走進北埔老街深處，一條靜謐巷弄串起兩個時代：一側是清代素樸馬背黑瓦、紅磚青石砌成的金廣福公館，一側是寄棟紅瓦、洗石子車寄門廊的姜阿新洋樓。',
    subline: '百年開庄史與茶金風華，就在咫尺之間靜默對話。',
    panFrom: 'scale(1.02) translate(0%, 0%)',
    panTo: 'scale(1.11) translate(-1.8%, -1%)',
  },
  {
    id: 'scene-2',
    group: 'jinguangfu',
    actLabel: '第二幕 · 道光開庄',
    title: '金廣福公館：閩粵合股的拓墾起點',
    yearTag: '清道光十五年（1835）· 國定古蹟',
    image: ASSETS.jinguangfuOld,
    durationSec: 8,
    narration:
      '道光十五年，廣東客籍姜秀鑾與福建閩籍林德修、周邦正跨族群合股，「金」為吉字、「廣」指粵籍、「福」指閩籍，就此奠定北埔、峨眉與寶山的開墾基業。',
    subline: '全臺罕見官督民辦的跨族群合股墾號總部。',
    panFrom: 'scale(1.08) translate(1.2%, 0%)',
    panTo: 'scale(1.01) translate(-1%, 0.5%)',
  },
  {
    id: 'scene-3',
    group: 'jinguangfu',
    actLabel: '第三幕 · 磚石守望',
    title: '馬背黑瓦與卵石前埕：山城歲月的沉穩格局',
    yearTag: '四合院格局 · 素樸馬背黑瓦・紅磚青石門廳・卵石牆基與前埕',
    image: ASSETS.jinguangfuCourtyardInk,
    durationSec: 8,
    narration:
      '白牆護龍下以溪谷卵石疊砌厚實牆腳，中央凹壽門廳採上紅磚、下青石砌成，屋頂則是素樸穩重的灰黑瓦與圓潤馬背山牆——一磚一石皆是先民拓土安身的印記。',
    subline: '修繕後的寬闊卵石前埕至今仍回盪著百年聚落的沉靜秩序。',
    panFrom: 'scale(1.02) translate(-1.5%, 0.8%)',
    panTo: 'scale(1.1) translate(1.5%, -0.8%)',
  },
  {
    id: 'scene-4',
    group: 'jiang',
    actLabel: '第四幕 · 洋樓落成',
    title: '姜阿新洋樓：匠心雕琢的山城洗石子洋樓',
    yearTag: '1946–1949 · 匠師彭玉理監造・車寄門廊與半圓浮雕眉窗',
    image: ASSETS.jiangMansionOld,
    objectPosition: 'object-[50%_46%]',
    durationSec: 8,
    narration:
      '百餘年後，北埔茶業鉅子姜阿新斥資興建兩層洋樓，以淺灰白洗石子立面、二樓半圓形浮雕眉窗與突出車寄門廊為表，內裡則以烏心石、台灣檜木與樟木精雕細琢。',
    subline: '黑白舊影中的庭園老樹與洋樓門廊，曾是山城最耀眼的風景。',
    panFrom: 'scale(1.01) translate(0%, 1%)',
    panTo: 'scale(1.1) translate(0%, -1.5%)',
  },
  {
    id: 'scene-5',
    group: 'jiang',
    actLabel: '第五幕 · 茶金廳堂',
    title: '永光公司客廳：一盞東方美人茶香飄海外',
    yearTag: '1950 年代 · 台灣茶金歲月・國際商旅賓館',
    image: ASSETS.jiangTeaSalonFilmInk,
    durationSec: 8,
    narration:
      '午後斜陽穿過寬敞格子窗灑進廳堂，瓷壺裡傾出琥珀色的東方美人茶湯。這裡不只是家族居所，更是迎來各國茶商、見證北埔「茶金」盛世的迎賓沙龍。',
    subline: '溫潤木香與蜜果茶韻，曾讓小鎮北埔與世界相連。',
    panFrom: 'scale(1.09) translate(1.6%, 0%)',
    panTo: 'scale(1.01) translate(-1.4%, 0.5%)',
  },
  {
    id: 'scene-6',
    group: 'jiang',
    actLabel: '第六幕 · 磚瓦新生',
    title: '失而復得的守護：從家族記憶走向公共文化',
    yearTag: '2012 家族買回修復 · 今日姜阿新洋樓風華',
    image: ASSETS.jiangMansionScene6,
    objectPosition: 'object-[50%_38%]',
    durationSec: 8,
    narration:
      '歷經茶市興落與洋樓易主，姜家後代於 2012 年集資買回老宅、攜手古蹟修復。今日步入前庭草坪仰望紅瓦洗石子立面與車寄門廊，百年北埔的文化微光依舊溫潤明亮。',
    subline: '預約走入雙古蹟，親手推開這頁活著的山城建築史。',
    panFrom: 'scale(1.03) translate(0%, 0%)',
    panTo: 'scale(1.11) translate(0%, -1.2%)',
  },
];

// 小遊戲一：姜阿新洋樓 5 處建築密碼探索（對應真實立面圖座標）
const JIANG_HOTSPOTS: ArchHotspot[] = [
  {
    id: 'roof-frieze',
    numChar: '壹',
    title: '寄棟式紅瓦屋頂與簷下雕花飾帶',
    subtitle: '洋樓立面的優雅冠冕',
    x: 50,
    y: 17,
    question:
      '姜阿新洋樓於 1946 至 1949 年由北埔在地匠師彭玉理監造，其屋頂與外牆立面最顯著的工藝特色為何？',
    options: [
      {
        label: '四面斜坡寄棟式紅瓦屋頂，搭配淺灰白仿石切割洗石子與簷下雕花飾帶',
        isCorrect: true,
        feedback: '精準無誤！溫潤的紅瓦斜屋頂與細膩的洗石子立面雕飾，展現和洋折衷的典雅氣度。',
      },
      {
        label: '全棟採用歐洲進口白色大理石砌成高聳圓頂尖塔',
        isCorrect: false,
        feedback: '其實這座洋樓並沒有歐式高聳圓頂，而是以台灣匠師巧手打造的寄棟式紅瓦屋頂與仿石切割洗石子立面聞名！',
      },
    ],
    story:
      '四坡寄棟式紅瓦屋頂既利於北埔山城排水，又與緊鄰的傳統合院紅瓦屋脊自然呼應；屋簷下方一整排細緻的泥塑雕花飾帶，更顯大戶宅邸的內斂華貴。',
    literaryNote: '建築筆記：外牆洗石子刻意拉出仿石塊分割線，在陽光下泛出溫潤灰白色澤，歷經七十餘載依然挺拔。',
  },
  {
    id: 'lunette-windows',
    numChar: '貳',
    title: '二樓半圓形洗石子浮雕眉窗與珍木廳堂',
    subtitle: '和洋折衷的立面與內在靈魂',
    x: 27,
    y: 39,
    question:
      '二樓整排白色格子窗上方飾有精美的貝殼花草半圓浮雕，走進窗後的洋樓室內，最令建築學者讚嘆的「內在靈魂」是什麼？',
    options: [
      {
        label: '全室鋪設鋼筋水泥牆面與純現代金屬吊燈',
        isCorrect: false,
        feedback: '再想想看！洋樓最珍貴之處在於內部大量運用台灣檜木、烏心石與樟木的溫潤木構與和室空間。',
      },
      {
        label: '烏心石、台灣檜木與樟木雕琢的榫接天花與和洋廳堂',
        isCorrect: true,
        feedback: '答對了！洋樓「外洋內中兼和風」，室內匯聚多款珍貴台灣原木，木作雕花絲毫不輸大宅名院。',
      },
    ],
    story:
      '正面二樓共有七扇半圓形浮雕眉窗，窗內則藏著精緻的西式客廳、手刻神明廳與典雅日式榻榻米和室，推開陽台白門即可遠眺北埔山嵐與老街屋脊。',
    literaryNote: '茶金軼事：室內樓梯與雕花天花板皆為老師傅純手工製作，至今仍散發淡雅檜木芬芳。',
  },
  {
    id: 'porte-cochere',
    numChar: '參',
    title: '突出式車寄門廊與鏤空花磚陽台',
    subtitle: '永光茶業公司的迎賓玄關',
    x: 50,
    y: 54,
    question:
      '正中央向外突出的方柱「車寄門廊」（雨庇玄關）、紅白方格地磚與二樓四瓣鏤空花磚陽台，當年最主要的時代用途是？',
    options: [
      {
        label: '作為「永光公司」接待各國茶商與貴賓下車入廳的體面會館門面',
        isCorrect: true,
        feedback: '完全正確！這裡正是「茶金」年代北埔接軌國際茶市的外交舞台，雨天貴賓下車也能從容步入大廳。',
      },
      {
        label: '作為北埔老街每日早市的公有菜市場攤位',
        isCorrect: false,
        feedback: '這座突出式車寄門廊可是當年「茶虎」姜阿新接待外商與銀行貴賓的尊榮迎賓玄關！',
      },
    ],
    story:
      '1950 年代北埔東方美人茶與紅茶外銷海內外，這座配有圓形玻璃壁燈與紅白格紋地磚的車寄門廊，迎送過無數遠道而來的洋行代表，上方陽台的鏤空幾何花磚更成視覺焦點。',
    literaryNote: '實地看點：細看二樓陽台女兒牆上的四瓣幾何鏤空花磚，兼具通風採光與現代主義幾何美感。',
  },
  {
    id: 'bay-plinth',
    numChar: '肆',
    title: '一樓凸窗與仿石砌厚實基座',
    subtitle: '順應山城氣候的建築巧思',
    x: 78,
    y: 73,
    question:
      '左右對稱的一樓多角形凸窗下方，築有厚實的「仿石砌抬高基座」，這樣的建築設計如何回應北埔山城氣候？',
    options: [
      {
        label: '純粹為了外觀裝飾，下方完全沒有防潮或空間機能',
        isCorrect: false,
        feedback: '匠師處處藏著生活智慧！洋樓抬高基座兼具防潮隔濕、結構穩固與半地下儲藏空間機能。',
      },
      {
        label: '抬高防潮、引導地下空間通風，同時讓立面看來沉穩大器',
        isCorrect: true,
        feedback: '眼光獨到！仿石砌基座能有效隔絕地面濕氣，讓屋內珍貴木作與茶葉常保乾爽。',
      },
    ],
    story:
      '北埔三面環山、晨昏霧氣豐沛，彭玉理匠師打造凸出多角窗增加室內採光與視野，並以粗糙鑿面質感的仿石砌基座托起整座洋樓，細膩守護木構歷久彌新。',
    literaryNote: '工藝細節：對比一樓粗獷仿石砌牆腳與二樓平滑洗石子牆面，呈現豐富層次感。',
  },
  {
    id: 'courtyard',
    numChar: '伍',
    title: '前庭綠蔭草坪與家族買回的守護故事',
    subtitle: '從拍賣易主到文化新生',
    x: 34,
    y: 90,
    question:
      '1965 年茶業景氣轉折後，姜阿新洋樓曾一度因債務抵押易主，最後是如何重回大眾眼前的？',
    options: [
      {
        label: '2012 年由姜家後代集資買回，攜手修復為文化展示空間',
        isCorrect: true,
        feedback: '令人動容！歷經近半世紀輾轉，姜家後代齊心買回阿公的洋樓，才讓這份茶金記憶完整留存。',
      },
      {
        label: '拆除原建物後在原址重新以鋼構仿建',
        isCorrect: false,
        feedback: '洋樓珍貴之處正是原汁原味保存！2012 年由姜家後代集資買回後進行細緻古蹟修復。',
      },
    ],
    story:
      '佇立在弧形車道與翠綠草坪前仰望洋樓正面，見證的不只是商海浮沉，更是一個家族對土地與先人手藝最深情的守望。',
    literaryNote: '參訪提醒：今日洋樓由姜阿新教育基金會悉心維護，須依預約時段入內導覽。',
  },
];

// 小遊戲二（第一重）：「金・廣・福」三字合股印信配對
const PACT_SEALS: PactMatchItem[] = [
  {
    char: '金',
    roleTag: '合股吉字',
    correctMeaningId: 'gold',
    revealNote: '「金」為商號吉祥字，寓意開墾順利、財源匯聚與墾隘興旺。',
  },
  {
    char: '廣',
    roleTag: '粵籍墾首',
    correctMeaningId: 'guangdong',
    revealNote: '「廣」代表廣東（粵籍）客家族群，由墾首姜秀鑾率領入山開墾。',
  },
  {
    char: '福',
    roleTag: '閩籍股東',
    correctMeaningId: 'fujian',
    revealNote: '「福」代表福建（閩籍）河洛族群，由林德修、周邦正出資合股。',
  },
];

const PACT_MEANING_CARDS = [
  {
    id: 'guangdong',
    title: '廣東粵籍客家族群',
    desc: '由北埔開庄墾首姜秀鑾帶領，肩負前線拓墾與隘防重任。',
  },
  {
    id: 'fujian',
    title: '福建閩籍河洛族群',
    desc: '由竹塹林德修、周邦正等仕紳合資，跨族群出資共拓大隘。',
  },
  {
    id: 'gold',
    title: '商號開市聚財吉字',
    desc: '清代合股商號慣用之吉祥首字，象徵合作無間、百業興隆。',
  },
];

// 小遊戲二（第二重）：金廣福公館 4 處真實格局巡禮（對應真實水墨立面座標）
const JGF_HOTSPOTS: ArchHotspot[] = [
  {
    id: 'horseback-roof',
    numChar: '壹',
    title: '素樸灰黑瓦與圓潤馬背山牆',
    subtitle: '客庄墾隘公館的沉穩規制',
    x: 50,
    y: 38,
    question:
      '仔細看金廣福公館的單層合院屋頂，它並未採用華麗高翹的燕尾脊，而是素樸灰黑瓦搭配圓潤的「馬背」山牆，這反映出什麼歷史氣質？',
    options: [
      {
        label: '原本建有高聳三層歐式尖塔，後來才改成黑瓦平房',
        isCorrect: false,
        feedback: '金廣福公館自道光年間起就是樸實堅固的傳統單層四合院格局，以黑瓦與圓潤馬背山牆為最大特色！',
      },
      {
        label: '作為前線拓墾與議事的辦事公館，講求堅固實用與樸實內斂的客庄風格',
        isCorrect: true,
        feedback: '好眼力！金廣福公館不事奢華彩繪，以平直黑瓦與圓潤馬背山牆流露開墾先民沉穩實幹的氣度。',
      },
    ],
    story:
      '深灰板瓦隨北埔山嵐映出靜謐色澤，左右護龍山牆以柔和弧線收成「馬背」屋脊，不張揚卻自帶百年開庄總部的端莊格局。',
    literaryNote: '建築筆記：公館外型刻意保持素樸，無繁複剪黏彩繪，是台灣現存極具代表性的拓墾公館建築。',
  },
  {
    id: 'recessed-hall',
    numChar: '貳',
    title: '上紅磚下青石砌・凹壽門廳',
    subtitle: '堅實防禦的入口立面',
    x: 61,
    y: 52,
    question:
      '正門向內退縮形成「凹壽」門廊，兩側牆面採「上砌紅磚、下築厚實青石條台度」與直柵窗，這樣設計最主要的功能是？',
    options: [
      {
        label: '兼顧擋風遮雨、防潮防盜與開墾前線的警戒防禦安全',
        isCorrect: true,
        feedback: '完全正確！厚實青石台度耐雨防潮又堅不可摧，搭配內縮門廊與堅固窗柵，守護公館帳冊與議事安全。',
      },
      {
        label: '純粹為了擺設歐式櫥窗與展示現代商品',
        isCorrect: false,
        feedback: '這可是道光年間山城前線的實用智慧！退縮的凹壽門廊、青石台度與直柵窗兼具禮儀氣勢與安全防衛功能。',
      },
    ],
    story:
      '早年北埔位處大隘拓墾前沿，公館既要處理帳冊與土地租佃，也肩負聚落防務重任，紅磚赭紅配青石沉灰，成為公館最鮮明的視覺印記。',
    literaryNote: '實地尋訪：深色雙開木門上懸有傳統門聯，與左右磚石牆面共構出莊重而溫厚的入口風景。',
  },
  {
    id: 'cobblestone',
    numChar: '參',
    title: '白牆護龍與溪谷卵石牆基',
    subtitle: '取自大地的堅實根基',
    x: 13,
    y: 61,
    question:
      '左右兩側潔白粉牆的橫屋（護龍）下方，築有滿滿圓潤飽滿的「溪谷卵石牆基」，展現了北埔先民哪項就地取材的建築智慧？',
    options: [
      {
        label: '從海邊長途運來珊瑚礁石堆砌作為造景花台',
        isCorrect: false,
        feedback: '北埔靠山不靠海，這些厚實圓石正是先民就近取自當地溪谷的天然卵石！',
      },
      {
        label: '取北埔溪谷堅硬卵石砌成牆腳，防潮、耐震又防雨水侵蝕',
        isCorrect: true,
        feedback: '太準確了！卵石牆基不只堅固防濕氣上滲，與上方白灰粉牆形成極具韻味的質樸對比。',
      },
    ],
    story:
      '一顆顆大小勻稱的溪谷卵石緊密咬合，上承潔白土埆灰泥粉牆與傳統木窗，撐起金廣福公館近兩百年的風雨歲月。',
    literaryNote: '觸覺風景：灰青卵石、素白護龍牆與門前蒼勁老樹相映，宛如一幅活著的台灣水墨畫。',
  },
  {
    id: 'courtyard',
    numChar: '肆',
    title: '卵石鋪面中軸步道與寬闊前埕',
    subtitle: '開庄百年的議事聚場',
    x: 50,
    y: 79,
    question:
      '踏上筆直通往大門的扁平卵石中軸步道與寬闊前埕，昔日北埔鄉親聚集在公館最常進行哪些公共事務？',
    options: [
      {
        label: '簽訂墾約、收繳租穀、商議聚落防務與鄉里公約',
        isCorrect: true,
        feedback: '正解！公館就像當年大隘地區的行政與經濟心臟，維繫著北埔、峨眉、寶山的秩序。',
      },
      {
        label: '專供西洋樂團演奏舞會的私人洋式舞廳',
        isCorrect: false,
        feedback: '洋式沙龍是百年後姜阿新洋樓的風景；金廣福公館則是道光年間議事、收租與守護鄉里的辦事中樞。',
      },
    ],
    story:
      '開闊的卵石前埕與左右翠綠草坪，將閩粵拓墾夥伴凝聚在同一片屋簷下，也讓今日北埔以金廣福、天水堂與慈天宮為軸心，綿延出獨特的聚落肌理。',
    literaryNote: '空間對話：走出公館轉個彎便是姜阿新洋樓，一步跨越清代拓墾與戰後茶金兩段傳奇。',
  },
];

// 紀念小物：手繪明信片組（台灣懷舊淡彩水墨手繪版）
const HANDDRAWN_POSTCARDS = [
  {
    id: 'jiang-postcard',
    title: '姜阿新洋樓',
    editionTag: '手繪淡彩水墨 · 茶金洋樓篇',
    yearLine: '1946–1949 · 北埔縣定古蹟',
    image: ASSETS.postcardJiangHanddrawn,
    alt: '姜阿新洋樓正面手繪淡彩水墨明信片',
    postmarkTop: '新竹・北埔',
    postmarkBottom: '茶金洋樓誌',
    stampChar: '茶',
    greeting: '致 漫步北埔山城的旅人：',
    message:
      '午後薄霧輕拂寄棟紅瓦與洗石子車寄門廊，半圓浮雕眉窗內彷彿仍浮動著東方美人茶的蜜果香氣。歷經茶金興落與家族買回修復，這座典雅洋樓為北埔守住了最溫潤的時代微光。',
    signature: '龍瑛宗的時光解密檔案 · 典藏手繪版',
  },
  {
    id: 'jinguangfu-postcard',
    title: '金廣福公館',
    editionTag: '手繪淡彩水墨 · 道光開庄篇',
    yearLine: '1835 道光十五年 · 國定古蹟',
    image: ASSETS.postcardJinguangfuHanddrawn,
    alt: '金廣福公館手繪淡彩水墨明信片',
    postmarkTop: '新竹・北埔',
    postmarkBottom: '道光開庄誌',
    stampChar: '墾',
    greeting: '致 走讀百年老街的旅人：',
    message:
      '清道光十五年，「金、廣、福」三字寫下閩粵跨族群合股拓墾的起點。素樸黑瓦馬背山牆下、紅磚青石門廳與溪谷卵石前埕間，至今仍靜靜回盪著山城開庄百年的沉穩足音。',
    signature: '龍瑛宗的時光解密檔案 · 典藏手繪版',
  },
] as const;

export const Station5Architecture: React.FC<Station5ArchitectureProps> = ({
  isCompleted,
  onComplete,
}) => {
  // 一、今昔對照狀態
  const [selectedBuilding, setSelectedBuilding] = useState<BuildingKey>('jiang');
  const [compareViewMode, setCompareViewMode] = useState<'slider' | 'panorama'>('slider');
  const [sliderPos, setSliderPos] = useState<number>(50);
  const [viewedBoth, setViewedBoth] = useState<Record<BuildingKey, boolean>>({
    jiang: true,
    jinguangfu: false,
  });
  const [justStamped, setJustStamped] = useState<boolean>(false);

  // 二、雙古蹟紀實微電影狀態
  const [filmMode, setFilmMode] = useState<FilmMode>('all');
  const [filmSceneIdx, setFilmSceneIdx] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [sceneElapsed, setSceneElapsed] = useState<number>(0);
  const [filmAudioOn, setFilmAudioOn] = useState<boolean>(true);
  const [filmWatchedOnce, setFilmWatchedOnce] = useState<boolean>(false);

  // 五、手繪明信片翻面狀態
  const [flippedPostcards, setFlippedPostcards] = useState<Record<string, boolean>>({});

  // 三、姜阿新洋樓介紹小遊戲狀態
  const [activeJiangSpotId, setActiveJiangSpotId] = useState<string>(JIANG_HOTSPOTS[0].id);
  const [solvedJiangSpots, setSolvedJiangSpots] = useState<string[]>([]);
  const [jiangFeedback, setJiangFeedback] = useState<{
    spotId: string;
    isCorrect: boolean;
    text: string;
  } | null>(null);

  // 四、金廣福公館介紹小遊戲狀態（第一重：三字合股配對；第二重：四處建築探索）
  const [selectedPactChar, setSelectedPactChar] = useState<'金' | '廣' | '福'>('金');
  const [matchedPacts, setMatchedPacts] = useState<Record<string, boolean>>({});
  const [pactFeedback, setPactFeedback] = useState<{
    isCorrect: boolean;
    text: string;
  } | null>(null);
  const [activeJgfSpotId, setActiveJgfSpotId] = useState<string>(JGF_HOTSPOTS[0].id);
  const [solvedJgfSpots, setSolvedJgfSpots] = useState<string[]>([]);
  const [jgfFeedback, setJgfFeedback] = useState<{
    spotId: string;
    isCorrect: boolean;
    text: string;
  } | null>(null);

  const active = BUILDINGS[selectedBuilding];

  const activeFilmPlaylist = useMemo(() => {
    if (filmMode === 'all') return FILM_SCENES;
    return FILM_SCENES.filter((s) => s.group === filmMode);
  }, [filmMode]);

  const currentScene =
    activeFilmPlaylist[Math.min(filmSceneIdx, activeFilmPlaylist.length - 1)] ||
    activeFilmPlaylist[0];

  const totalFilmDuration = useMemo(
    () => activeFilmPlaylist.reduce((acc, s) => acc + s.durationSec, 0),
    [activeFilmPlaylist]
  );

  const elapsedBeforeCurrentScene = useMemo(
    () =>
      activeFilmPlaylist
        .slice(0, filmSceneIdx)
        .reduce((acc, s) => acc + s.durationSec, 0),
    [activeFilmPlaylist, filmSceneIdx]
  );

  const totalElapsed = Math.min(
    totalFilmDuration,
    elapsedBeforeCurrentScene + sceneElapsed
  );
  const filmProgressPct =
    totalFilmDuration > 0 ? (totalElapsed / totalFilmDuration) * 100 : 0;

  // 微電影自動播放計時器
  useEffect(() => {
    if (!isPlaying) return;
    const tickMs = 100;
    const timer = window.setInterval(() => {
      setSceneElapsed((prev) => {
        const next = prev + tickMs / 1000;
        if (next >= currentScene.durationSec) {
          if (filmSceneIdx < activeFilmPlaylist.length - 1) {
            setFilmSceneIdx((idx) => idx + 1);
            return 0;
          } else {
            setIsPlaying(false);
            setFilmWatchedOnce(true);
            return currentScene.durationSec;
          }
        }
        return next;
      });
    }, tickMs);

    return () => window.clearInterval(timer);
  }, [isPlaying, currentScene.durationSec, filmSceneIdx, activeFilmPlaylist.length]);

  // 連續古韻五聲配樂控制（依影片章節自動切換「道光開庄／茶金沙龍」曲調，離開或暫停即乾淨淡出）
  useEffect(() => {
    if (isPlaying && filmAudioOn) {
      soundEngine.startFilmMusic(currentScene.group);
    } else {
      soundEngine.stopFilmMusic();
    }
  }, [isPlaying, filmAudioOn, currentScene.group]);

  // 離開第五站元件時確保配樂完全停止
  useEffect(() => {
    return () => {
      soundEngine.stopFilmMusic();
    };
  }, []);

  const handleTogglePlay = () => {
    soundEngine.playProjectorClick();
    if (!isPlaying) {
      let targetGroup = currentScene.group;
      if (
        filmSceneIdx === activeFilmPlaylist.length - 1 &&
        sceneElapsed >= currentScene.durationSec - 0.1
      ) {
        setFilmSceneIdx(0);
        setSceneElapsed(0);
        targetGroup = activeFilmPlaylist[0]?.group || 'jinguangfu';
      }
      if (filmAudioOn) {
        soundEngine.startFilmMusic(targetGroup);
      }
      setIsPlaying(true);
      setFilmWatchedOnce(true);
    } else {
      soundEngine.stopFilmMusic();
      setIsPlaying(false);
    }
  };

  const handleSelectFilmMode = (mode: FilmMode) => {
    soundEngine.playProjectorClick();
    setFilmMode(mode);
    setFilmSceneIdx(0);
    setSceneElapsed(0);
    const firstMood = mode === 'jiang' ? 'jiang' : 'jinguangfu';
    if (filmAudioOn) {
      soundEngine.startFilmMusic(firstMood);
    }
    setIsPlaying(true);
    setFilmWatchedOnce(true);
  };

  const handleJumpFilmScene = (idx: number) => {
    soundEngine.playProjectorClick();
    setFilmSceneIdx(idx);
    setSceneElapsed(0);
  };

  const handleTogglePostcardFlip = (cardId: string) => {
    soundEngine.playCardFlip();
    setFlippedPostcards((prev) => ({ ...prev, [cardId]: !prev[cardId] }));
  };

  const handleSwitchBuilding = (key: BuildingKey) => {
    soundEngine.playPageTurn();
    setSelectedBuilding(key);
    setCompareViewMode('slider');
    setViewedBoth((prev) => ({ ...prev, [key]: true }));
  };

  const handleAnswerJiangSpot = (
    spot: ArchHotspot,
    option: { label: string; isCorrect: boolean; feedback: string }
  ) => {
    setJiangFeedback({
      spotId: spot.id,
      isCorrect: option.isCorrect,
      text: option.feedback,
    });
    if (option.isCorrect) {
      soundEngine.playSealCarveCorrect();
      setSolvedJiangSpots((prev) =>
        prev.includes(spot.id) ? prev : [...prev, spot.id]
      );
    } else {
      soundEngine.playWoodKnockWrong();
    }
  };

  const handleMatchPactMeaning = (meaningId: string) => {
    const targetSeal = PACT_SEALS.find((s) => s.char === selectedPactChar);
    if (!targetSeal) return;
    if (targetSeal.correctMeaningId === meaningId) {
      soundEngine.playSealCarveCorrect();
      const updated = { ...matchedPacts, [targetSeal.char]: true };
      setMatchedPacts(updated);
      setPactFeedback({
        isCorrect: true,
        text: `印信契合！${targetSeal.revealNote}`,
      });
      const nextUnsolved = PACT_SEALS.find((s) => !updated[s.char]);
      if (nextUnsolved) {
        setSelectedPactChar(nextUnsolved.char);
      }
    } else {
      soundEngine.playWoodKnockWrong();
      setPactFeedback({
        isCorrect: false,
        text: `「${targetSeal.char}」字另有深意，再細讀提示試試看！`,
      });
    }
  };

  const handleAnswerJgfSpot = (
    spot: ArchHotspot,
    option: { label: string; isCorrect: boolean; feedback: string }
  ) => {
    setJgfFeedback({
      spotId: spot.id,
      isCorrect: option.isCorrect,
      text: option.feedback,
    });
    if (option.isCorrect) {
      soundEngine.playSealCarveCorrect();
      setSolvedJgfSpots((prev) =>
        prev.includes(spot.id) ? prev : [...prev, spot.id]
      );
    } else {
      soundEngine.playWoodKnockWrong();
    }
  };

  const activeJiangSpot =
    JIANG_HOTSPOTS.find((s) => s.id === activeJiangSpotId) || JIANG_HOTSPOTS[0];
  const activeJgfSpot =
    JGF_HOTSPOTS.find((s) => s.id === activeJgfSpotId) || JGF_HOTSPOTS[0];

  const allJiangSolved = solvedJiangSpots.length === JIANG_HOTSPOTS.length;
  const allPactsMatched = PACT_SEALS.every((s) => matchedPacts[s.char]);
  const allJgfSolved = allPactsMatched && solvedJgfSpots.length === JGF_HOTSPOTS.length;
  const canStamp = isCompleted || (allJiangSolved && allJgfSolved);

  const handleFinishStation = () => {
    if (!canStamp) {
      soundEngine.playWoodKnockWrong();
      return;
    }
    soundEngine.playStampThud();
    setJustStamped(true);
    onComplete();
  };

  const formatTime = (sec: number) => {
    const s = Math.max(0, Math.floor(sec));
    const m = Math.floor(s / 60);
    const rem = s % 60;
    return `${m}:${rem < 10 ? '0' : ''}${rem}`;
  };

  return (
    <div className="space-y-9">
      {/* 刊頭文藝繪卷：姜阿新洋樓 × 金廣福公館 雙古蹟水墨長卷 */}
      <header className="xuan-paper archive-frame overflow-hidden border border-[#6E4E2E]/35">
        <div className="relative aspect-[16/8.2] sm:aspect-[16/7] w-full overflow-hidden bg-[#ECE3D1]">
          <img
            src={ASSETS.archTwinHeritageInk}
            alt="北埔姜阿新洋樓與金廣福公館隔巷相望台灣懷舊水墨繪卷"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover object-center select-none"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-[#211710]/90 via-[#211710]/30 to-transparent"
          />

          {/* 右上角直書文藝落款 */}
          <div
            aria-hidden="true"
            className="hidden sm:flex flex-col items-center absolute top-4 right-5 px-2 py-2.5 bg-[#FAF4E8]/92 border border-[#7D5830]/45 text-[#3F2A1A] font-serif-tc text-[11px] tracking-[0.28em] shadow-xs"
            style={{ writingMode: 'vertical-rl' }}
          >
            茶金洋樓 · 百年公館
          </div>

          <div className="absolute inset-x-0 bottom-0 p-5 sm:p-7 flex flex-col sm:flex-row sm:items-end justify-between gap-3 text-[#FAF4E8]">
            <div className="space-y-1.5 max-w-2xl">
              <p className="text-[11px] sm:text-xs tracking-[0.24em] text-[#E8CFA1] font-serif-tc">
                第五站 · 姜阿新洋樓、金廣福公館 · 山城建築風華誌
              </p>
              <h3 className="font-serif-tc text-2xl sm:text-[28px] font-bold tracking-wider text-[#FFFBF2] leading-snug">
                磚瓦對照：百年開庄公館與茶金洋樓
              </h3>
              <p className="font-serif-tc text-xs sm:text-sm text-[#EFE3CE]/95 leading-relaxed">
                「一巷之隔，百年光陰交會。一側是道光十五年閩粵合股築起的素樸馬背黑瓦與卵石公館，另一側是戰後茶金年代以寄棟紅瓦、洗石子車寄門廊與台灣檜木精雕而成的姜阿新洋樓。」
              </p>
            </div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#3B2118]/85 border border-[#E5B877]/40 text-[#FCE6C4] text-[11px] font-serif-tc tracking-wider whitespace-nowrap shrink-0">
              <Clock className="w-3.5 h-3.5 shrink-0 text-[#E8CFA1]" />
              <span>預約時段參訪・須依指定時間入場</span>
            </div>
          </div>
        </div>

        {/* 雙古蹟建築紀年條幅 */}
        <div className="px-5 sm:px-7 py-3 bg-[#F3E9D6] border-t border-[#7D5830]/25 flex flex-wrap items-center justify-between gap-x-6 gap-y-1.5 text-xs font-serif-tc text-[#4E3824]">
          <span className="font-bold tracking-[0.22em] text-[#8E3B2B]">
            山城建築紀年手札
          </span>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[#5E4732] tracking-wider">
            <span>道光十五年 (1835) 金廣福公館立基</span>
            <span aria-hidden="true" className="opacity-45">·</span>
            <span>民國三十八年 (1949) 姜阿新洋樓落成</span>
            <span aria-hidden="true" className="opacity-45">·</span>
            <span>一巷跨越開墾與茶金</span>
          </div>
        </div>
      </header>

      {/* 壹、雙古蹟紀實微電影：《一巷百年：金廣福公館與姜阿新洋樓》 */}
      <section className="xuan-paper archive-frame p-5 sm:p-8 space-y-5 bg-[#FAF5EA]/95 border border-[#6E4E2E]/25">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-3 pb-4 border-b border-[#6E4E2E]/18">
          <div className="space-y-1">
            <p className="text-[11px] tracking-[0.26em] text-[#7D5830] font-serif-tc flex items-center gap-1.5">
              <Film className="w-3.5 h-3.5 text-[#8E3B2B]" />
              <span>山城人文微電影 · 雙古蹟導覽短片</span>
            </p>
            <h4 className="font-serif-tc text-xl font-bold text-[#2C241E] tracking-wide">
              壹、放映小短片：《一巷百年・金廣福公館與姜阿新洋樓》
            </h4>
            <p className="text-xs text-[#645344] leading-relaxed">
              按下放映鍵，在柔緩運鏡與水墨分鏡之間，以不到一分鐘的文藝紀實短片走讀兩座古蹟跨越百年的身世故事。
            </p>
          </div>

          {/* 篇章篩選器 */}
          <div className="flex flex-wrap items-center gap-1.5 text-xs font-serif-tc">
            {(
              [
                { id: 'all', label: '完整雙古蹟篇' },
                { id: 'jinguangfu', label: '金廣福公館篇' },
                { id: 'jiang', label: '姜阿新洋樓篇' },
              ] as { id: FilmMode; label: string }[]
            ).map((tab) => {
              const activeTab = filmMode === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => handleSelectFilmMode(tab.id)}
                  className={`px-3 py-1.5 border transition-colors cursor-pointer whitespace-nowrap ${
                    activeTab
                      ? 'border-[#352315] bg-[#352315] text-[#FAF5E8] font-bold'
                      : 'border-[#7D5830]/30 bg-[#F5EDDD] text-[#4E3824] hover:bg-[#EAE0CB]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* 16:9 懷舊文藝電影銀幕 */}
        <div className="relative w-full aspect-[16/9] overflow-hidden bg-[#19130E] border-2 border-[#3E2C1E] shadow-[0_22px_42px_-18px_rgba(34,22,12,0.55)] select-none">
          {/* 銀幕影像層（平滑 Ken Burns 運鏡） */}
          <img
            key={currentScene.id}
            src={currentScene.image}
            alt={currentScene.title}
            referrerPolicy="no-referrer"
            className={`w-full h-full object-cover ${currentScene.objectPosition || 'object-center'}`}
            style={{
              transform: isPlaying ? currentScene.panTo : currentScene.panFrom,
              transition: isPlaying
                ? `transform ${currentScene.durationSec}s linear`
                : 'transform 0.6s ease-out',
            }}
          />

          {/* 電影暗角與溫潤懷舊膠片調光 */}
          <div
            aria-hidden="true"
            className="absolute inset-0 pointer-events-none"
            style={{
              background:
                'linear-gradient(180deg, rgba(20,14,10,0.48) 0%, rgba(20,14,10,0.06) 36%, rgba(20,14,10,0.22) 66%, rgba(16,11,7,0.88) 100%)',
            }}
          />

          {/* 四角細緻老膠片取景框線 */}
          <div aria-hidden="true" className="absolute inset-3 pointer-events-none">
            <span className="absolute top-0 left-0 w-4 h-4 border-t border-l border-[#FAF2E1]/55" />
            <span className="absolute top-0 right-0 w-4 h-4 border-t border-r border-[#FAF2E1]/55" />
            <span className="absolute bottom-0 left-0 w-4 h-4 border-b border-l border-[#FAF2E1]/55" />
            <span className="absolute bottom-0 right-0 w-4 h-4 border-b border-r border-[#FAF2E1]/55" />
          </div>

          {/* 銀幕上方：幕次標記、配樂曲目與年代浮水印 */}
          <div className="absolute top-4 left-5 right-5 flex items-center justify-between gap-3 pointer-events-none">
            <div className="flex items-center gap-2">
              <div className="px-2.5 py-1 bg-[#1B130D]/78 border border-[#E5C99A]/40 text-[#F7E6C4] font-serif-tc text-[11px] tracking-[0.22em]">
                {currentScene.actLabel}
              </div>
              {isPlaying && filmAudioOn && (
                <div className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 bg-[#254436]/82 border border-[#B9D0C3]/40 text-[#EAF3EC] font-serif-tc text-[10px] tracking-[0.16em]">
                  <Music className="w-3 h-3 animate-pulse text-[#E5C99A]" />
                  <span>
                    {currentScene.group === 'jinguangfu'
                      ? '配樂：《茶金》劇樂・山城古道弦樂行板'
                      : '配樂：《茶金》劇樂・東方美人茶香序曲'}
                  </span>
                </div>
              )}
            </div>
            <div className="hidden md:block text-[11px] font-serif-tc tracking-[0.16em] text-[#EFE2C8]/90">
              {currentScene.yearTag}
            </div>
          </div>

          {/* 暫停／尚未開始時中央文藝放映鈕 */}
          {!isPlaying && (
            <button
              type="button"
              onClick={handleTogglePlay}
              aria-label="播放雙古蹟導覽短片"
              className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-[#18110C]/32 hover:bg-[#18110C]/22 transition-colors cursor-pointer group"
            >
              <span className="w-16 h-16 rounded-full bg-[#FAF4E8]/92 group-hover:scale-105 transition-transform border-2 border-[#7D5830] text-[#352315] shadow-[0_12px_28px_rgba(0,0,0,0.45)] flex items-center justify-center pl-1">
                <Play className="w-7 h-7 fill-current" />
              </span>
              <span className="mt-3 px-3.5 py-1 bg-[#1E150E]/82 border border-[#E5C99A]/35 text-[#FAF2E1] font-serif-tc text-xs tracking-[0.22em]">
                {totalElapsed > 0.2 ? '繼續放映短片' : '點擊放映・雙古蹟介紹短片'}
              </span>
            </button>
          )}

          {/* 銀幕下方：電影標題與文藝旁白字幕 */}
          <div
            onClick={isPlaying ? handleTogglePlay : undefined}
            className={`absolute inset-x-0 bottom-0 px-5 sm:px-8 pb-5 pt-10 flex flex-col items-center text-center ${
              isPlaying ? 'cursor-pointer' : 'pointer-events-none'
            }`}
          >
            <h5 className="font-serif-tc text-base sm:text-xl font-bold text-[#FFFBF2] tracking-[0.14em] drop-shadow-sm">
              {currentScene.title}
            </h5>
            <p className="mt-1.5 max-w-2xl font-serif-tc text-xs sm:text-sm text-[#F5EAD5] leading-relaxed drop-shadow-sm">
              {currentScene.narration}
            </p>
            <p className="mt-1 text-[11px] font-serif-tc tracking-[0.18em] text-[#E6C993]/90 hidden sm:block">
              —— {currentScene.subline}
            </p>
          </div>
        </div>

        {/* 放映控制列與進度時間軸 */}
        <div className="p-3.5 sm:p-4 bg-[#F3E9D6] border border-[#7D5830]/28 space-y-3">
          {/* 連續進度條 */}
          <div className="space-y-1.5">
            <div className="h-1.5 w-full bg-[#593E2B]/18 overflow-hidden">
              <div
                className="h-full bg-[#8E3B2B] transition-all duration-150"
                style={{ width: `${filmProgressPct}%` }}
              />
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-serif-tc text-[#4E3824]">
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={handleTogglePlay}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-[#352315] hover:bg-[#4B3321] text-[#FAF5E8] font-bold tracking-[0.14em] cursor-pointer transition-colors"
                >
                  {isPlaying ? (
                    <>
                      <Pause className="w-3.5 h-3.5" />
                      暫停放映
                    </>
                  ) : (
                    <>
                      <Play className="w-3.5 h-3.5" />
                      開始放映
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() =>
                    handleJumpFilmScene(
                      (filmSceneIdx - 1 + activeFilmPlaylist.length) %
                        activeFilmPlaylist.length
                    )
                  }
                  aria-label="上一幕"
                  className="p-1.5 border border-[#7D5830]/35 bg-[#FAF5E8] hover:bg-[#EADFC9] text-[#352315] cursor-pointer"
                >
                  <SkipBack className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    handleJumpFilmScene(
                      (filmSceneIdx + 1) % activeFilmPlaylist.length
                    )
                  }
                  aria-label="下一幕"
                  className="p-1.5 border border-[#7D5830]/35 bg-[#FAF5E8] hover:bg-[#EADFC9] text-[#352315] cursor-pointer"
                >
                  <SkipForward className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playPageTurn();
                    setFilmSceneIdx(0);
                    setSceneElapsed(0);
                    if (filmAudioOn) {
                      soundEngine.startFilmMusic(
                        activeFilmPlaylist[0]?.group || 'jinguangfu'
                      );
                    }
                    setIsPlaying(true);
                  }}
                  aria-label="重新放映"
                  className="p-1.5 border border-[#7D5830]/35 bg-[#FAF5E8] hover:bg-[#EADFC9] text-[#352315] cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const nextOn = !filmAudioOn;
                    setFilmAudioOn(nextOn);
                    if (nextOn && isPlaying) {
                      soundEngine.startFilmMusic(currentScene.group);
                    } else {
                      soundEngine.stopFilmMusic();
                    }
                  }}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 border border-[#7D5830]/35 bg-[#FAF5E8] hover:bg-[#EADFC9] text-[#352315] cursor-pointer"
                >
                  {filmAudioOn ? (
                    <Volume2 className="w-3.5 h-3.5 text-[#395142]" />
                  ) : (
                    <VolumeX className="w-3.5 h-3.5 text-[#8A7765]" />
                  )}
                  <span className="hidden sm:inline">
                    {filmAudioOn ? '影片配樂：開' : '影片配樂：關'}
                  </span>
                </button>
              </div>

              <div className="tabular-nums tracking-wider text-[#5A4330]">
                第 {filmSceneIdx + 1} / {activeFilmPlaylist.length} 幕 ·{' '}
                {formatTime(totalElapsed)} / {formatTime(totalFilmDuration)}
              </div>
            </div>
          </div>

          {/* 快捷章節選單 */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2 pt-1">
            {activeFilmPlaylist.map((scene, idx) => {
              const isCurrent = idx === filmSceneIdx;
              return (
                <button
                  key={scene.id}
                  type="button"
                  onClick={() => handleJumpFilmScene(idx)}
                  className={`text-left px-2.5 py-2 border transition-all cursor-pointer ${
                    isCurrent
                      ? 'border-[#8E3B2B] bg-[#FFFDF8] shadow-xs'
                      : 'border-[#7D5830]/22 bg-[#FAF4E8]/80 hover:bg-[#EFE4CF]'
                  }`}
                >
                  <p className="text-[10px] font-serif-tc tracking-wider text-[#8E3B2B] font-bold">
                    {scene.actLabel.split(' · ')[0]}
                  </p>
                  <p className="text-[11px] font-serif-tc text-[#352315] truncate mt-0.5">
                    {scene.actLabel.split(' · ')[1] || scene.title}
                  </p>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* 貳、磚瓦今昔對照：姜阿新洋樓（正面對齊）＆ 金廣福公館 */}
      <section className="xuan-paper archive-frame p-5 sm:p-8 space-y-5 bg-[#FAF5EA]/95 border border-[#6E4E2E]/25">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 pb-3 border-b border-[#6E4E2E]/18">
          <div className="space-y-1">
            <p className="text-[11px] tracking-[0.26em] text-[#7D5830] font-serif-tc">
              正面歷史影像對照 · 雙古蹟歲月顯影滑桿
            </p>
            <h4 className="font-serif-tc text-xl font-bold text-[#2C241E] tracking-wide">
              貳、磚瓦今昔：正面舊影與修繕新貌
            </h4>
          </div>
          <span className="text-xs font-serif-tc text-[#7D5830] font-semibold tracking-wider shrink-0">
            目前檢視：{active.name}（{selectedBuilding === 'jiang' ? '1 / 2' : '2 / 2'}）
          </span>
        </div>

        {/* 快速對照切換鈕與建築年代標註 */}
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-serif-tc">
          <span className="text-[#6B513B] tracking-wider">
            {active.name} · {active.yearBadge}
          </span>
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                setCompareViewMode('slider');
                setSliderPos(92);
              }}
              className={`px-2.5 py-1 border cursor-pointer transition-colors ${
                compareViewMode === 'slider' && sliderPos >= 80
                  ? 'border-[#352315] bg-[#352315] text-[#FAF5E8] font-bold'
                  : 'border-[#593E2B]/30 bg-[#FAF5E8] hover:bg-[#EFE4CE] text-[#352315]'
              }`}
            >
              黑白舊影
            </button>
            <button
              type="button"
              onClick={() => {
                setCompareViewMode('slider');
                setSliderPos(50);
              }}
              className={`px-2.5 py-1 border cursor-pointer transition-colors ${
                compareViewMode === 'slider' && sliderPos > 20 && sliderPos < 80
                  ? 'border-[#352315] bg-[#352315] text-[#FAF5E8] font-bold'
                  : 'border-[#593E2B]/30 bg-[#FAF5E8] hover:bg-[#EFE4CE] text-[#352315]'
              }`}
            >
              並排對照
            </button>
            <button
              type="button"
              onClick={() => {
                setCompareViewMode('slider');
                setSliderPos(8);
              }}
              className={`px-2.5 py-1 border cursor-pointer transition-colors ${
                compareViewMode === 'slider' && sliderPos <= 20
                  ? 'border-[#352315] bg-[#352315] text-[#FAF5E8] font-bold'
                  : 'border-[#593E2B]/30 bg-[#FAF5E8] hover:bg-[#EFE4CE] text-[#352315]'
              }`}
            >
              現代新貌
            </button>
            {active.panoramaSrc && (
              <button
                type="button"
                onClick={() => {
                  soundEngine.playPageTurn();
                  setCompareViewMode('panorama');
                }}
                className={`px-2.5 py-1 border cursor-pointer transition-colors ${
                  compareViewMode === 'panorama'
                    ? 'border-[#254436] bg-[#254436] text-[#FAF5E8] font-bold'
                    : 'border-[#254436]/40 bg-[#EDF3EE] hover:bg-[#DFEAE1] text-[#254436]'
                }`}
              >
                全景實景
              </button>
            )}
          </div>
        </div>

        {/* 實景圖片滑動對照／全景實景主視覺 */}
        {compareViewMode === 'panorama' && active.panoramaSrc ? (
          <div className="relative w-full max-w-[760px] mx-auto aspect-[4/3] overflow-hidden border border-[#593E2B]/40 bg-[#241912] shadow-[0_18px_36px_-18px_rgba(44,29,17,0.45)] select-none animate-page-enter">
            <InkImage
              src={active.panoramaSrc}
              alt={`${active.name} 全景實景`}
              fallbackTitle={`${active.name} 全景實景`}
              className="w-full h-full object-contain object-center"
            />
            <div className="absolute top-3 left-3 px-2.5 py-1 bg-[#254436]/88 text-[#FAF5E8] text-xs font-serif-tc tracking-widest pointer-events-none">
              姜阿新洋樓・全景實景（左鄰傳統古厝屋脊）
            </div>
            <button
              type="button"
              onClick={() => {
                soundEngine.playPageTurn();
                setCompareViewMode('slider');
              }}
              className="absolute bottom-3 right-3 px-3 py-1.5 bg-[#FAF5E8]/92 hover:bg-[#FFFDF8] border border-[#352315]/40 text-[#352315] text-xs font-serif-tc font-bold tracking-wider cursor-pointer shadow-sm"
            >
              返回今昔滑動對照
            </button>
          </div>
        ) : (
          <div className="relative w-full max-w-[760px] mx-auto aspect-[4/3] overflow-hidden border border-[#593E2B]/40 bg-[#2A1D15] shadow-[0_18px_36px_-18px_rgba(44,29,17,0.45)] select-none">
            {/* 底層：修繕新貌（彩色實景） */}
            <InkImage
              src={active.newSrc}
              alt={`${active.name} 現代修繕新貌`}
              fallbackTitle={`${active.name} 修繕新貌`}
              className={`absolute inset-0 w-full h-full object-cover ${active.newObjectPosition || 'object-center'}`}
            />

            {/* 上層：黑白舊影（依 sliderPos 裁切顯示） */}
            <div
              className="absolute inset-0 overflow-hidden"
              style={{ clipPath: `inset(0 ${100 - sliderPos}% 0 0)` }}
            >
              <InkImage
                src={active.oldSrc}
                alt={`${active.name} 歷史黑白舊影`}
                fallbackTitle={`${active.name} 黑白舊影`}
                className={`w-full h-full object-cover ${active.oldObjectPosition || 'object-center'}`}
              />
            </div>

            {/* 中央滑動分割線與握把 */}
            <div
              aria-hidden="true"
              className="absolute top-0 bottom-0 w-0.5 bg-[#FAF5E8] shadow-[0_0_12px_rgba(0,0,0,0.65)] pointer-events-none"
              style={{ left: `${sliderPos}%` }}
            >
              <div className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-[#FAF5E8] border-2 border-[#352315] text-[#352315] shadow-md flex items-center justify-center">
                <MoveHorizontal className="w-4 h-4" />
              </div>
            </div>

            {/* 圖片角落年代標籤 */}
            <div className="absolute top-3 left-3 px-2.5 py-1 bg-[#1E140D]/80 text-[#FAF5E8] text-xs font-serif-tc tracking-widest pointer-events-none">
              以前的{active.name}（黑白舊影）
            </div>
            <div className="absolute top-3 right-3 px-2.5 py-1 bg-[#254436]/86 text-[#FAF5E8] text-xs font-serif-tc tracking-widest pointer-events-none">
              現代的{active.name}（修繕新貌）
            </div>

            <input
              type="range"
              min={0}
              max={100}
              value={sliderPos}
              aria-label={`拖曳比較${active.name}黑白舊影與修繕新貌`}
              onChange={(e) => {
                soundEngine.playSliderSweep();
                setSliderPos(Number(e.target.value));
              }}
              className="absolute inset-0 w-full h-full opacity-0 cursor-ew-resize z-20"
            />
          </div>
        )}

        {/* 相片下方高辨識度雙古蹟切換列（同頁面直覺切換姜阿新洋樓 ⇄ 金廣福公館） */}
        <div className="bg-[#EFE4CE]/90 border-2 border-[#8E5B32]/35 p-3 sm:p-4 space-y-2.5 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs sm:text-sm font-serif-tc font-bold text-[#352315] flex items-center gap-1.5 tracking-wide">
              <ArrowLeftRight className="w-4 h-4 text-[#9B3526] shrink-0" />
              <span>點擊下方按鈕切換雙古蹟對照（共 2 處）</span>
            </p>
            <span className="text-[11px] font-serif-tc text-[#66503C]">
              左右拖曳上方相片滑桿看今昔變化
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {(['jiang', 'jinguangfu'] as BuildingKey[]).map((key, idx) => {
              const item = BUILDINGS[key];
              const isCurrent = selectedBuilding === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => handleSwitchBuilding(key)}
                  aria-pressed={isCurrent}
                  className={`group relative flex items-center gap-3 p-2.5 sm:p-3 text-left border-2 transition-all cursor-pointer ${
                    isCurrent
                      ? 'border-[#352315] bg-[#352315] text-[#FAF5E8] shadow-[0_10px_22px_-10px_rgba(35,20,10,0.65)]'
                      : 'border-[#9B3526]/55 bg-[#FFFDF8] text-[#2C1E14] hover:border-[#9B3526] hover:bg-[#FBF1DF] shadow-sm'
                  }`}
                >
                  {/* 古蹟實景縮圖預覽 */}
                  <div
                    className={`w-16 h-12 sm:w-[72px] sm:h-[52px] shrink-0 overflow-hidden border ${
                      isCurrent ? 'border-[#E6C994]/70' : 'border-[#593E2B]/30'
                    }`}
                  >
                    <InkImage
                      src={item.newSrc}
                      alt={item.name}
                      fallbackTitle={item.name}
                      className={`w-full h-full object-cover transition-transform duration-300 group-hover:scale-105 ${
                        item.newObjectPosition || 'object-center'
                      }`}
                    />
                  </div>

                  {/* 古蹟名稱與明確切換提示 */}
                  <div className="min-w-0 flex-1 space-y-0.5">
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`font-serif-tc text-sm sm:text-base font-bold tracking-wide truncate ${
                          isCurrent ? 'text-[#FFFDF8]' : 'text-[#2C1E14]'
                        }`}
                      >
                        0{idx + 1}・{item.name}
                      </span>
                      {isCurrent ? (
                        <span className="shrink-0 inline-flex items-center gap-1 px-2 py-0.5 bg-[#E4C282] text-[#26180E] text-[11px] font-serif-tc font-bold tracking-wider">
                          <CheckCircle2 className="w-3 h-3" />
                          檢視中
                        </span>
                      ) : (
                        <span className="shrink-0 inline-flex items-center gap-0.5 px-2 py-0.5 bg-[#9B3526] text-[#FFFDF8] text-[11px] font-serif-tc font-bold tracking-wider group-hover:bg-[#7E281B] transition-colors">
                          點此切換
                          <ChevronRight className="w-3.5 h-3.5" />
                        </span>
                      )}
                    </div>
                    <p
                      className={`text-[11px] font-serif-tc truncate ${
                        isCurrent ? 'text-[#DFD0B7]' : 'text-[#6B513B]'
                      }`}
                    >
                      {item.yearBadge}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* 建築導讀與文學對照說明 */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-[#593E2B]/15">
          <div className="p-4 bg-[#F4EAD5] border border-[#593E2B]/20 space-y-1.5">
            <p className="text-xs font-serif-tc font-bold text-[#66503C] tracking-wider">
              往昔印記 · 黑白舊影
            </p>
            <p className="text-sm text-[#352315] leading-relaxed">
              {active.pastDesc}
            </p>
          </div>
          <div className="p-4 bg-[#F4EAD5] border border-[#593E2B]/20 space-y-1.5">
            <p className="text-xs font-serif-tc font-bold text-[#254436] tracking-wider">
              今日風華 · 修繕新貌
            </p>
            <p className="text-sm text-[#352315] leading-relaxed">
              {active.presentDesc}
            </p>
          </div>
        </div>

        <div className="p-4 bg-[#FAF5E8] border border-[#593E2B]/20 space-y-1.5">
          <p className="font-serif-tc text-sm font-bold text-[#352315]">
            {active.name} · {active.eraTag}
          </p>
          <p className="text-sm text-[#593E2B] leading-relaxed">
            {active.summary}
          </p>
          <p className="text-xs sm:text-sm text-[#254436] leading-relaxed pt-1">
            {active.literaryLink}
          </p>
        </div>
      </section>

      {/* 參、姜阿新洋樓介紹小遊戲：茶金洋樓・五處建築密碼探索 */}
      <section className="xuan-paper archive-frame p-5 sm:p-8 space-y-6 bg-[#FAF5EA]/95 border border-[#6E4E2E]/25">
        <div className="flex flex-wrap items-end justify-between gap-3 pb-4 border-b border-[#6E4E2E]/18">
          <div className="space-y-1">
            <p className="text-[11px] tracking-[0.26em] text-[#7D5830] font-serif-tc flex items-center gap-1.5">
              <Compass className="w-3.5 h-3.5 text-[#9B3526]" />
              <span>姜阿新洋樓互動小遊戲 · 建築立面尋寶</span>
            </p>
            <h4 className="font-serif-tc text-xl font-bold text-[#2C241E] tracking-wide">
              參、姜阿新洋樓解謎：茶金洋樓五處建築密碼
            </h4>
            <p className="text-xs text-[#645344] leading-relaxed">
              點選水墨建築立面圖上的五枚硃砂標記（壹～伍），逐一解開彭玉理匠師的建築巧思與永光茶金歲月。
            </p>
          </div>
          <div className="flex items-center gap-2 text-xs font-serif-tc">
            <span className="px-3 py-1 bg-[#F3E9D6] border border-[#7D5830]/30 text-[#4E3824] tabular-nums">
              已解開 {solvedJiangSpots.length} / {JIANG_HOTSPOTS.length} 處建築密碼
            </span>
            {allJiangSolved && (
              <span className="px-2.5 py-1 border border-[#A34232]/80 bg-[#FAF2E8] text-[#A34232] font-bold tracking-[0.18em]">
                洋樓密碼已解
              </span>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* 左側：台灣懷舊水墨姜阿新洋樓立面互動圖 */}
          <div className="lg:col-span-7 space-y-3">
            <div className="relative w-full aspect-[16/9] overflow-hidden border border-[#6E4D2D]/40 bg-[#F2E9D7] shadow-[0_16px_32px_-16px_rgba(48,30,17,0.4)]">
              <img
                src={ASSETS.jiangMansionBlueprintInk}
                alt="姜阿新洋樓台灣懷舊水墨建築立面探索圖"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover select-none"
              />

              {/* 五處建築密碼互動熱點 */}
              {JIANG_HOTSPOTS.map((spot) => {
                const isSelected = spot.id === activeJiangSpot.id;
                const isSolved = solvedJiangSpots.includes(spot.id);
                return (
                  <button
                    key={spot.id}
                    type="button"
                    onClick={() => {
                      soundEngine.playPageTurn();
                      setActiveJiangSpotId(spot.id);
                      setJiangFeedback(null);
                    }}
                    aria-label={`探索${spot.title}`}
                    style={{ left: `${spot.x}%`, top: `${spot.y}%` }}
                    className={`absolute -translate-x-1/2 -translate-y-1/2 w-8 h-8 sm:w-9 sm:h-9 rounded-full font-serif-tc text-xs font-bold flex items-center justify-center transition-all cursor-pointer border-2 shadow-md ${
                      isSolved
                        ? isSelected
                          ? 'bg-[#395142] border-[#FAF4E8] text-[#FFFBF2] scale-115 ring-4 ring-[#395142]/35'
                          : 'bg-[#4A6352] border-[#FAF4E8] text-[#FFFBF2] hover:scale-110'
                        : isSelected
                          ? 'bg-[#9E3B2B] border-[#FAF4E8] text-[#FFFBF2] scale-115 ring-4 ring-[#9E3B2B]/35'
                          : 'bg-[#A34232]/92 border-[#FAF4E8] text-[#FFFBF2] hover:scale-110'
                    }`}
                  >
                    {isSolved ? '✓' : spot.numChar}
                  </button>
                );
              })}

              <div
                aria-hidden="true"
                className="absolute bottom-2 left-2.5 px-2 py-0.5 bg-[#FAF3E4]/90 border border-[#6E4D2D]/35 text-[#432E1C] font-serif-tc text-[10px] tracking-[0.18em] pointer-events-none"
              >
                姜阿新洋樓 · 立面圖說
              </div>
            </div>

            {/* 底部五處快捷索引鈕 */}
            <div className="grid grid-cols-5 gap-1.5">
              {JIANG_HOTSPOTS.map((spot) => {
                const isSelected = spot.id === activeJiangSpot.id;
                const isSolved = solvedJiangSpots.includes(spot.id);
                return (
                  <button
                    key={spot.id}
                    type="button"
                    onClick={() => {
                      soundEngine.playPageTurn();
                      setActiveJiangSpotId(spot.id);
                      setJiangFeedback(null);
                    }}
                    className={`px-2 py-1.5 text-[11px] font-serif-tc border transition-colors cursor-pointer truncate ${
                      isSelected
                        ? 'border-[#352315] bg-[#352315] text-[#FAF5E8] font-bold'
                        : isSolved
                          ? 'border-[#4A6352]/45 bg-[#E9F0EA] text-[#2F4A38]'
                          : 'border-[#7D5830]/25 bg-[#F5EDDD] text-[#4E3824] hover:bg-[#EAE0CB]'
                    }`}
                  >
                    {spot.numChar} · {spot.title.slice(0, 4)}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 右側：建築密碼解謎卡與修復圖說 */}
          <div className="lg:col-span-5 p-5 bg-[#F4EAD6]/90 border border-[#7D5830]/30 space-y-4">
            <div className="flex items-start justify-between gap-2 pb-3 border-b border-[#7D5830]/20">
              <div>
                <p className="text-[11px] font-serif-tc tracking-[0.2em] text-[#8E3B2B] font-bold">
                  建築密碼 {activeJiangSpot.numChar} · {activeJiangSpot.subtitle}
                </p>
                <h5 className="font-serif-tc text-base font-bold text-[#2C241E] mt-0.5">
                  {activeJiangSpot.title}
                </h5>
              </div>
              {solvedJiangSpots.includes(activeJiangSpot.id) && (
                <span className="shrink-0 px-2 py-0.5 border border-[#4A6352] text-[#395142] bg-[#FAF5E8] font-serif-tc text-[10px] font-bold tracking-widest">
                  已銘刻
                </span>
              )}
            </div>

            {!solvedJiangSpots.includes(activeJiangSpot.id) ? (
              <div className="space-y-3">
                <p className="text-sm font-serif-tc text-[#352315] leading-relaxed">
                  {activeJiangSpot.question}
                </p>
                <div className="space-y-2.5">
                  {activeJiangSpot.options.map((opt, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => handleAnswerJiangSpot(activeJiangSpot, opt)}
                      className="group w-full text-left px-3.5 py-3 bg-[#FFFDF8] hover:bg-[#F5EBD7] border border-[#7D5830]/42 hover:border-[#8E3B2B] shadow-xs hover:shadow-md hover:-translate-y-0.5 text-xs sm:text-sm font-serif-tc text-[#2C241E] transition-all duration-150 cursor-pointer leading-relaxed flex items-center justify-between gap-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8E3B2B]"
                    >
                      <span className="flex items-start gap-2.5">
                        <span className="inline-flex items-center justify-center w-6 h-6 shrink-0 border border-[#8E3B2B]/45 bg-[#FAF2E8] group-hover:bg-[#8E3B2B] group-hover:text-[#FAF5E8] font-serif-tc text-xs font-bold text-[#8E3B2B] transition-colors mt-0.5">
                          {idx === 0 ? '甲' : '乙'}
                        </span>
                        <span>{opt.label}</span>
                      </span>
                      <ChevronRight className="w-4 h-4 text-[#8E3B2B]/70 group-hover:text-[#8E3B2B] group-hover:translate-x-0.5 transition-transform shrink-0" />
                    </button>
                  ))}
                </div>
                {jiangFeedback && jiangFeedback.spotId === activeJiangSpot.id && (
                  <div
                    className={`p-3 text-xs font-serif-tc leading-relaxed border ${
                      jiangFeedback.isCorrect
                        ? 'bg-[#E9F0EA] border-[#4A6352]/40 text-[#264030]'
                        : 'bg-[#FAF0EC] border-[#A34232]/35 text-[#7A2D20]'
                    }`}
                  >
                    {jiangFeedback.text}
                  </div>
                )}
              </div>
            ) : (
              <div className="space-y-3 animate-page-enter">
                <div className="p-3 bg-[#E9F0EA]/85 border border-[#4A6352]/35 text-xs font-serif-tc text-[#264030] leading-relaxed flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#395142] shrink-0 mt-0.5" />
                  <span>{activeJiangSpot.options.find((o) => o.isCorrect)?.feedback}</span>
                </div>
                <p className="text-sm font-serif-tc text-[#352315] leading-relaxed">
                  {activeJiangSpot.story}
                </p>
                <p className="text-xs font-serif-tc text-[#6A513B] bg-[#FAF4E8] p-3 border border-[#8E3B2B]/28 leading-relaxed">
                  {activeJiangSpot.literaryNote}
                </p>
                {solvedJiangSpots.length < JIANG_HOTSPOTS.length && (
                  <button
                    type="button"
                    onClick={() => {
                      const nextSpot = JIANG_HOTSPOTS.find(
                        (s) => !solvedJiangSpots.includes(s.id)
                      );
                      if (nextSpot) {
                        soundEngine.playPageTurn();
                        setActiveJiangSpotId(nextSpot.id);
                        setJiangFeedback(null);
                      }
                    }}
                    className="w-full py-2 bg-[#4A6352] hover:bg-[#3A5041] text-[#FAF5E8] text-xs font-serif-tc font-bold tracking-[0.18em] cursor-pointer transition-colors"
                  >
                    前往下一處未解建築密碼 →
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* 肆、金廣福公館介紹小遊戲：道光十五年・墾隘合股印信與四合院防禦格局 */}
      <section className="xuan-paper archive-frame p-5 sm:p-8 space-y-6 bg-[#FAF5EA]/95 border border-[#6E4E2E]/25">
        <div className="flex flex-wrap items-end justify-between gap-3 pb-4 border-b border-[#6E4E2E]/18">
          <div className="space-y-1">
            <p className="text-[11px] tracking-[0.26em] text-[#254436] font-serif-tc flex items-center gap-1.5">
              <Landmark className="w-3.5 h-3.5 text-[#395142]" />
              <span>金廣福公館互動小遊戲 · 開庄印信與格局巡禮</span>
            </p>
            <h4 className="font-serif-tc text-xl font-bold text-[#2C241E] tracking-wide">
              肆、金廣福公館解謎：閩粵合股印信與防禦格局
            </h4>
            <p className="text-xs text-[#645344] leading-relaxed">
              先為道光十五年「金・廣・福」三枚墾號印信配對字義，再點選水墨公館庭院四處防禦與建築格局，親探北埔開庄百年的基石。
            </p>
          </div>
          <div className="flex items-center gap-2 text-xs font-serif-tc">
            <span className="px-3 py-1 bg-[#F3E9D6] border border-[#7D5830]/30 text-[#4E3824] tabular-nums">
              印信 {Object.keys(matchedPacts).length}/3 · 格局 {solvedJgfSpots.length}/{JGF_HOTSPOTS.length}
            </span>
            {allJgfSolved && (
              <span className="px-2.5 py-1 border border-[#A34232]/80 bg-[#FAF2E8] text-[#A34232] font-bold tracking-[0.18em]">
                開庄古蹟已解
              </span>
            )}
          </div>
        </div>

        {/* 第一重：「金・廣・福」三字合股印信拼合小遊戲 */}
        <div className="p-4 sm:p-5 bg-[#F3E9D6]/90 border border-[#7D5830]/28 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="space-y-0.5">
              <p className="text-xs font-serif-tc font-bold text-[#352315] tracking-wider">
                第一重挑戰：「金・廣・福」墾號三字印信配對
              </p>
              <p className="text-[11px] font-serif-tc text-[#645344]">
                先點選上方一枚木刻印信，再點選下方對應的道光年間歷史涵義。
              </p>
            </div>
            {allPactsMatched && (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-[#395142] text-[#FAF5E8] text-[11px] font-serif-tc font-bold tracking-widest">
                <Sparkles className="w-3 h-3" />
                閩粵合股・印信齊全
              </span>
            )}
          </div>

          <div className="grid grid-cols-3 gap-3">
            {PACT_SEALS.map((seal) => {
              const matched = Boolean(matchedPacts[seal.char]);
              const isPicked = selectedPactChar === seal.char && !matched;
              return (
                <button
                  key={seal.char}
                  type="button"
                  onClick={() => {
                    soundEngine.playPageTurn();
                    setSelectedPactChar(seal.char);
                    setPactFeedback(null);
                  }}
                  className={`py-3 px-2 border-2 text-center transition-all cursor-pointer ${
                    matched
                      ? 'border-[#4A6352] bg-[#E8EFE9] text-[#264030]'
                      : isPicked
                        ? 'border-[#9E3B2B] bg-[#FFFDF8] text-[#9E3B2B] shadow-sm -translate-y-0.5'
                        : 'border-[#7D5830]/35 bg-[#FAF4E8] text-[#352315] hover:bg-[#EFE4CE]'
                  }`}
                >
                  <div className="font-serif-tc text-2xl sm:text-3xl font-bold tracking-widest">
                    {seal.char}
                  </div>
                  <div className="text-[10px] font-serif-tc mt-1 tracking-wider opacity-85">
                    {matched ? `已契合 · ${seal.roleTag}` : isPicked ? '請點選下方釋義' : '點擊選取此印'}
                  </div>
                </button>
              );
            })}
          </div>

          {!allPactsMatched ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
              {PACT_MEANING_CARDS.map((card) => {
                const alreadyUsed = PACT_SEALS.some(
                  (s) => s.correctMeaningId === card.id && matchedPacts[s.char]
                );
                return (
                  <button
                    key={card.id}
                    type="button"
                    disabled={alreadyUsed}
                    onClick={() => handleMatchPactMeaning(card.id)}
                    className={`group text-left p-3.5 border transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9E3B2B] ${
                      alreadyUsed
                        ? 'border-[#4A6352]/35 bg-[#E8EFE9]/75 text-[#3F5948] cursor-default'
                        : 'border-[#7D5830]/45 bg-[#FFFDF8] shadow-xs hover:bg-[#F5EBD7] hover:border-[#9E3B2B] hover:shadow-md hover:-translate-y-0.5 text-[#352315] cursor-pointer'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <p className="font-serif-tc font-bold text-xs sm:text-sm inline-flex items-center gap-1.5">
                        {alreadyUsed && <CheckCircle2 className="w-3.5 h-3.5 text-[#395142] shrink-0" />}
                        <span>{card.title}</span>
                      </p>
                      {!alreadyUsed && (
                        <ChevronRight className="w-3.5 h-3.5 text-[#9E3B2B]/70 group-hover:translate-x-0.5 transition-transform shrink-0" />
                      )}
                    </div>
                    <p className="text-[11px] font-serif-tc text-[#635140] mt-1 leading-relaxed">
                      {card.desc}
                    </p>
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="p-3.5 bg-[#FAF4E8] border border-[#4A6352]/35 text-xs sm:text-sm font-serif-tc text-[#2A3F32] leading-relaxed">
              「金」為商號吉字、「廣」指廣東客籍墾首姜秀鑾、「福」指福建閩籍林德修與周邦正——清道光十五年跨族群攜手合股，正是北埔開庄最動人的合作起點。
            </div>
          )}

          {pactFeedback && !allPactsMatched && (
            <div
              className={`p-2.5 text-xs font-serif-tc border leading-relaxed ${
                pactFeedback.isCorrect
                  ? 'bg-[#E9F0EA] border-[#4A6352]/40 text-[#264030]'
                  : 'bg-[#FAF0EC] border-[#A34232]/35 text-[#7A2D20]'
              }`}
            >
              {pactFeedback.text}
            </div>
          )}
        </div>

        {/* 第二重：金廣福公館四處防禦與格局水墨巡禮 */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* 左側：台灣懷舊水墨金廣福公館四合院互動圖 */}
          <div className="lg:col-span-7 space-y-3">
            <div className="relative w-full aspect-[16/9] overflow-hidden border border-[#6E4D2D]/40 bg-[#F2E9D7] shadow-[0_16px_32px_-16px_rgba(48,30,17,0.4)]">
              <img
                src={ASSETS.jinguangfuCourtyardInk}
                alt="金廣福公館台灣懷舊水墨四合院格局探索圖"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover select-none"
              />

              {JGF_HOTSPOTS.map((spot) => {
                const isSelected = spot.id === activeJgfSpot.id;
                const isSolved = solvedJgfSpots.includes(spot.id);
                return (
                  <button
                    key={spot.id}
                    type="button"
                    onClick={() => {
                      soundEngine.playPageTurn();
                      setActiveJgfSpotId(spot.id);
                      setJgfFeedback(null);
                    }}
                    aria-label={`探索${spot.title}`}
                    style={{ left: `${spot.x}%`, top: `${spot.y}%` }}
                    className={`absolute -translate-x-1/2 -translate-y-1/2 w-8 h-8 sm:w-9 sm:h-9 rounded-full font-serif-tc text-xs font-bold flex items-center justify-center transition-all cursor-pointer border-2 shadow-md ${
                      isSolved
                        ? isSelected
                          ? 'bg-[#395142] border-[#FAF4E8] text-[#FFFBF2] scale-115 ring-4 ring-[#395142]/35'
                          : 'bg-[#4A6352] border-[#FAF4E8] text-[#FFFBF2] hover:scale-110'
                        : isSelected
                          ? 'bg-[#9E3B2B] border-[#FAF4E8] text-[#FFFBF2] scale-115 ring-4 ring-[#9E3B2B]/35'
                          : 'bg-[#A34232]/92 border-[#FAF4E8] text-[#FFFBF2] hover:scale-110'
                    }`}
                  >
                    {isSolved ? '✓' : spot.numChar}
                  </button>
                );
              })}

              <div
                aria-hidden="true"
                className="absolute bottom-2 left-2.5 px-2 py-0.5 bg-[#FAF3E4]/90 border border-[#6E4D2D]/35 text-[#432E1C] font-serif-tc text-[10px] tracking-[0.18em] pointer-events-none"
              >
                金廣福公館 · 四合院防禦圖說
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
              {JGF_HOTSPOTS.map((spot) => {
                const isSelected = spot.id === activeJgfSpot.id;
                const isSolved = solvedJgfSpots.includes(spot.id);
                return (
                  <button
                    key={spot.id}
                    type="button"
                    onClick={() => {
                      soundEngine.playPageTurn();
                      setActiveJgfSpotId(spot.id);
                      setJgfFeedback(null);
                    }}
                    className={`px-2 py-1.5 text-[11px] font-serif-tc border transition-colors cursor-pointer truncate ${
                      isSelected
                        ? 'border-[#352315] bg-[#352315] text-[#FAF5E8] font-bold'
                        : isSolved
                          ? 'border-[#4A6352]/45 bg-[#E9F0EA] text-[#2F4A38]'
                          : 'border-[#7D5830]/25 bg-[#F5EDDD] text-[#4E3824] hover:bg-[#EAE0CB]'
                    }`}
                  >
                    {spot.numChar} · {spot.title.slice(0, 4)}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 右側：金廣福公館格局解謎卡 */}
          <div className="lg:col-span-5 p-5 bg-[#F4EAD6]/90 border border-[#7D5830]/30 space-y-4">
            <div className="flex items-start justify-between gap-2 pb-3 border-b border-[#7D5830]/20">
              <div>
                <p className="text-[11px] font-serif-tc tracking-[0.2em] text-[#254436] font-bold">
                  格局巡禮 {activeJgfSpot.numChar} · {activeJgfSpot.subtitle}
                </p>
                <h5 className="font-serif-tc text-base font-bold text-[#2C241E] mt-0.5">
                  {activeJgfSpot.title}
                </h5>
              </div>
              {solvedJgfSpots.includes(activeJgfSpot.id) && (
                <span className="shrink-0 px-2 py-0.5 border border-[#4A6352] text-[#395142] bg-[#FAF5E8] font-serif-tc text-[10px] font-bold tracking-widest">
                  已銘刻
                </span>
              )}
            </div>

            {!solvedJgfSpots.includes(activeJgfSpot.id) ? (
              <div className="space-y-3">
                <p className="text-sm font-serif-tc text-[#352315] leading-relaxed">
                  {activeJgfSpot.question}
                </p>
                <div className="space-y-2.5">
                  {activeJgfSpot.options.map((opt, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => handleAnswerJgfSpot(activeJgfSpot, opt)}
                      className="group w-full text-left px-3.5 py-3 bg-[#FFFDF8] hover:bg-[#EDF3EE] border border-[#7D5830]/42 hover:border-[#254436] shadow-xs hover:shadow-md hover:-translate-y-0.5 text-xs sm:text-sm font-serif-tc text-[#2C241E] transition-all duration-150 cursor-pointer leading-relaxed flex items-center justify-between gap-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#254436]"
                    >
                      <span className="flex items-start gap-2.5">
                        <span className="inline-flex items-center justify-center w-6 h-6 shrink-0 border border-[#254436]/45 bg-[#EDF3EE] group-hover:bg-[#254436] group-hover:text-[#FAF5E8] font-serif-tc text-xs font-bold text-[#254436] transition-colors mt-0.5">
                          {idx === 0 ? '甲' : '乙'}
                        </span>
                        <span>{opt.label}</span>
                      </span>
                      <ChevronRight className="w-4 h-4 text-[#254436]/70 group-hover:text-[#254436] group-hover:translate-x-0.5 transition-transform shrink-0" />
                    </button>
                  ))}
                </div>
                {jgfFeedback && jgfFeedback.spotId === activeJgfSpot.id && (
                  <div
                    className={`p-3 text-xs font-serif-tc leading-relaxed border ${
                      jgfFeedback.isCorrect
                        ? 'bg-[#E9F0EA] border-[#4A6352]/40 text-[#264030]'
                        : 'bg-[#FAF0EC] border-[#A34232]/35 text-[#7A2D20]'
                    }`}
                  >
                    {jgfFeedback.text}
                  </div>
                )}
              </div>
            ) : (
              <div className="space-y-3 animate-page-enter">
                <div className="p-3 bg-[#E9F0EA]/85 border border-[#4A6352]/35 text-xs font-serif-tc text-[#264030] leading-relaxed flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#395142] shrink-0 mt-0.5" />
                  <span>{activeJgfSpot.options.find((o) => o.isCorrect)?.feedback}</span>
                </div>
                <p className="text-sm font-serif-tc text-[#352315] leading-relaxed">
                  {activeJgfSpot.story}
                </p>
                <p className="text-xs font-serif-tc text-[#6A513B] bg-[#FAF4E8] p-3 border border-[#395142]/30 leading-relaxed">
                  {activeJgfSpot.literaryNote}
                </p>
                {solvedJgfSpots.length < JGF_HOTSPOTS.length && (
                  <button
                    type="button"
                    onClick={() => {
                      const nextSpot = JGF_HOTSPOTS.find(
                        (s) => !solvedJgfSpots.includes(s.id)
                      );
                      if (nextSpot) {
                        soundEngine.playPageTurn();
                        setActiveJgfSpotId(nextSpot.id);
                        setJgfFeedback(null);
                      }
                    }}
                    className="w-full py-2 bg-[#4A6352] hover:bg-[#3A5041] text-[#FAF5E8] text-xs font-serif-tc font-bold tracking-[0.18em] cursor-pointer transition-colors"
                  >
                    前往下一處公館格局巡禮 →
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* 紀念小物：手繪明信片組（大尺寸台灣淡彩水墨手繪典藏明信片 + 第五版套印完成） */}
      <section className="xuan-paper-warm archive-frame border border-[#6E4E2E]/32 p-5 sm:p-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2.5 pb-4 border-b border-[#6E4E2E]/20">
          <div className="space-y-1">
            <p className="text-[11px] tracking-[0.26em] text-[#8E3B2B] font-serif-tc font-bold">
              第五站典藏收藏 · 台灣懷舊淡彩水墨版
            </p>
            <h4 className="font-serif-tc text-xl sm:text-2xl font-bold text-[#2C241E] tracking-wide">
              紀念小物：手繪明信片組
            </h4>
            <p className="text-xs sm:text-sm text-[#5F4B38] font-serif-tc leading-relaxed">
              特邀手繪風格繪製姜阿新洋樓與金廣福公館兩款棉紙水墨明信片；點擊任一張明信片可翻至背面細讀北埔文藝寄語與紀念郵戳。
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 text-xs font-serif-tc text-[#6A513B] shrink-0">
            <RotateCw className="w-3.5 h-3.5 text-[#8E3B2B]" />
            <span>點擊明信片自由翻面</span>
          </span>
        </div>

        {/* 兩張大尺寸手繪明信片雙欄展示（每張滿寬 3:2 實體明信片比例，支援 3D 翻面） */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8">
          {HANDDRAWN_POSTCARDS.map((card) => {
            const isFlipped = Boolean(flippedPostcards[card.id]);
            return (
              <div key={card.id} className="space-y-2.5">
                <button
                  type="button"
                  onClick={() => handleTogglePostcardFlip(card.id)}
                  aria-label={`${card.title}手繪明信片，點擊${isFlipped ? '翻回正面插畫' : '翻看背面手寫寄語'}`}
                  className="block w-full aspect-[16/11] min-h-[268px] sm:min-h-[296px] perspective-1000 text-left cursor-pointer group focus:outline-none"
                >
                  <div
                    className={`relative w-full h-full preserve-3d transition-transform duration-700 ease-out ${
                      isFlipped ? 'rotate-y-180' : 'group-hover:-translate-y-1'
                    }`}
                  >
                    {/* 正面：高精細台灣淡彩水墨手繪明信片 */}
                    <div className="absolute inset-0 backface-hidden bg-[#FFFDF8] p-2.5 sm:p-3.5 border border-[#6E4D2D]/42 shadow-[0_20px_38px_-18px_rgba(44,29,17,0.46)] flex flex-col">
                      <div className="relative flex-1 w-full overflow-hidden border border-[#7D5830]/25 bg-[#F2E9D7]">
                        <img
                          src={card.image}
                          alt={card.alt}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                        />
                        {/* 右上角溫潤手繪紙紋落款角標 */}
                        <div className="absolute top-2.5 right-2.5 px-2 py-0.5 bg-[#FAF4E8]/90 border border-[#7D5830]/35 text-[#432E1C] font-serif-tc text-[10px] tracking-[0.2em]">
                          手繪典藏
                        </div>
                      </div>

                      {/* 棉紙留白下緣印刷字樣 */}
                      <div className="pt-2.5 px-1 flex items-center justify-between gap-2 text-[#3D2B1C] font-serif-tc">
                        <div className="flex items-baseline gap-2 min-w-0">
                          <span className="text-sm sm:text-base font-bold tracking-wider truncate">
                            {card.title}
                          </span>
                          <span className="text-[11px] text-[#7A614A] truncate hidden sm:inline">
                            {card.yearLine}
                          </span>
                        </div>
                        <span className="inline-flex items-center gap-1 text-[11px] text-[#8E3B2B] tracking-wider shrink-0">
                          <RotateCw className="w-3 h-3" />
                          翻面閱讀
                        </span>
                      </div>
                    </div>

                    {/* 背面：懷舊棉紙明信片手寫寄語與北埔紀念郵戳（留足底部呼吸空間，文字置於中上區不裁切） */}
                    <div className="absolute inset-0 backface-hidden rotate-y-180 bg-[#FAF3E4] px-4 py-3.5 sm:px-5 sm:py-4 border border-[#6E4D2D]/45 shadow-[0_20px_38px_-18px_rgba(44,29,17,0.46)] flex flex-col">
                      {/* 頂部明信片抬頭 */}
                      <div className="flex items-center justify-between gap-2 border-b border-[#7D5830]/25 pb-1.5 shrink-0">
                        <span className="font-serif-tc text-[10px] sm:text-[11px] font-bold tracking-[0.14em] text-[#5B412A] whitespace-nowrap">
                          北埔紀念明信片 ·{' '}
                          <span className="tracking-[0.06em]">POSTCARD</span>
                        </span>
                        <span className="text-[10px] font-serif-tc text-[#8E3B2B] tracking-widest shrink-0 whitespace-nowrap">
                          點擊翻回正面
                        </span>
                      </div>

                      {/* 左右雙欄經典明信片版式（靠中上排版，底部留白清爽不遮字） */}
                      <div className="flex-1 grid grid-cols-12 gap-3 sm:gap-4 pt-2.5 pb-2 min-h-0">
                        {/* 左欄：手寫文藝寄語 */}
                        <div className="col-span-7 pr-2.5 sm:pr-3 border-r border-[#7D5830]/25 flex flex-col justify-start gap-2">
                          <p className="font-serif-tc text-[11px] sm:text-xs font-bold text-[#352315] leading-snug">
                            {card.greeting}
                          </p>
                          <p className="font-serif-tc text-[11px] sm:text-[12px] text-[#4C3826] leading-[1.6]">
                            {card.message}
                          </p>
                          <p className="font-serif-tc text-[10px] text-[#7B624B] tracking-wider pt-1">
                            —— {card.signature}
                          </p>
                        </div>

                        {/* 右欄：紀念郵票框、圓形郵戳與收件格線 */}
                        <div className="col-span-5 flex flex-col justify-start gap-3">
                          <div className="flex items-start justify-end gap-1.5 sm:gap-2 relative">
                            {/* 圓形北埔古蹟紀念郵戳 */}
                            <div
                              aria-hidden="true"
                              className="w-11 h-11 sm:w-13 sm:h-13 rounded-full border border-dashed border-[#9E3B2B]/70 flex flex-col items-center justify-center text-[#9E3B2B] -rotate-12 bg-[#FAF3E4]/70 shrink-0"
                            >
                              <span className="text-[8px] sm:text-[9px] font-serif-tc leading-tight tracking-wider">
                                {card.postmarkTop}
                              </span>
                              <span className="w-6 h-px bg-[#9E3B2B]/50 my-0.5" />
                              <span className="text-[8px] sm:text-[9px] font-serif-tc font-bold leading-tight">
                                {card.postmarkBottom}
                              </span>
                            </div>

                            {/* 懷舊郵票框 */}
                            <div className="w-10 h-13 sm:w-11 sm:h-14 border border-[#9E3B2B]/65 bg-[#FFFDF8] p-1 flex flex-col items-center justify-center text-[#9E3B2B] shrink-0">
                              <span className="font-serif-tc text-sm sm:text-base font-bold leading-none">
                                {card.stampChar}
                              </span>
                              <span className="text-[8px] font-serif-tc tracking-widest mt-1">
                                北埔郵資
                              </span>
                            </div>
                          </div>

                          {/* 經典橫式收件格線（置於郵票下方中段，不壓到底邊） */}
                          <div className="space-y-2.5 pt-1">
                            <div className="border-b border-[#7D5830]/35 pb-0.5 text-[10px] font-serif-tc text-[#7A614A] truncate">
                              新竹縣北埔鄉 · {card.title}
                            </div>
                            <div className="border-b border-[#7D5830]/35 h-2" />
                            <div className="border-b border-[#7D5830]/35 h-2" />
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </button>

                <div className="flex items-center justify-between px-1 text-[11px] font-serif-tc text-[#6B533E]">
                  <span>{card.editionTag}</span>
                  <span>{isFlipped ? '目前檢視：明信片背面寄語' : '目前檢視：正面手繪水墨'}</span>
                </div>
              </div>
            );
          })}
        </div>

        {/* 底部套印完成列 */}
        <div className="pt-5 border-t border-[#6E4E2E]/22 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="space-y-1 text-center md:text-left">
            <p className="font-serif-tc font-bold text-sm text-[#352315]">
              雙古蹟手繪明信片組已收錄至第五站紀念行囊
            </p>
            <p className="text-xs text-[#66503C] leading-relaxed font-serif-tc">
              {canStamp
                ? '你已解開姜阿新洋樓與金廣福公館全數建築密碼，完整收藏百年雙古蹟手繪明信片組並可蓋章！'
                : `請先完成上方雙古蹟互動解謎，即可解鎖第五版蓋章（洋樓密碼 ${solvedJiangSpots.length}/${JIANG_HOTSPOTS.length} · 合股印信 ${Object.keys(matchedPacts).length}/${PACT_SEALS.length} · 公館格局 ${solvedJgfSpots.length}/${JGF_HOTSPOTS.length}）。`}
            </p>
          </div>

          <div className="flex items-center gap-4 shrink-0">
            <SealStamp
              stationId={5}
              char="磚"
              label="第五版・姜阿新洋樓"
              unlocked={isCompleted}
              justStamped={justStamped}
              size="sm"
            />
            <button
              type="button"
              disabled={!canStamp}
              onClick={handleFinishStation}
              className={`inline-flex items-center gap-1.5 px-5 py-2.5 font-serif-tc font-bold text-sm tracking-widest transition-colors whitespace-nowrap ${
                canStamp
                  ? 'bg-[#7D4532] hover:bg-[#623526] text-[#FAF5E8] cursor-pointer'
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
                  完成雙古蹟解謎解鎖
                </>
              )}
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};
