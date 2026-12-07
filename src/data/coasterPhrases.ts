/**
 * 第三站「三十九號北埔擂茶」紀念小物：龍瑛宗文本優美詞語杯墊資料檔（五選一）
 * 精選五則出自龍瑛宗代表作之已核對優美意象與詞語，並保留作品名稱與原文摘句欄位，
 * 日後主辦方如需增修替換，僅需修改此陣列即可立即更新。
 */

export interface CoasterPhrase {
  id: string;
  slotLabel: string; // 選單標籤
  phrase: string; // 顯示於杯墊中央的龍瑛宗文本優美詞語
  workTitle: string; // 作品名稱
  source: string; // 出處與發表年份
  excerpt: string; // 對應原文摘句
  motif: 'tea' | 'plum' | 'bamboo' | 'book' | 'moon'; // 搭配的復古水墨紋樣
  moodNote: string; // 意境賞析
}

export const COASTER_PHRASES: CoasterPhrase[] = [
  {
    id: 'phrase-1',
    slotLabel: '一 · 清澄蒼茫',
    phrase: '青磁色天空',
    workTitle: '龍瑛宗〈植有木瓜樹的小鎮〉',
    source: '1937 年・經典代表作',
    excerpt: '「森林上面是清澄的青磁色天空無涯無邊地綿亙著。」',
    motif: 'tea',
    moodNote: '青瓷般澄澈深遠的南國天色，映照靜謐而幽遠的詩意。',
  },
  {
    id: 'phrase-2',
    slotLabel: '二 · 斜陽微溫',
    phrase: '橙色的微光',
    workTitle: '龍瑛宗〈植有木瓜樹的小鎮〉',
    source: '1937 年・經典代表作',
    excerpt: '「三月末的斜陽把橙色的微光投射在野地上、森林裡。」',
    motif: 'plum',
    moodNote: '春末斜陽灑落野地與林間的溫潤色澤，細膩而柔美。',
  },
  {
    id: 'phrase-3',
    slotLabel: '三 · 月影如詩',
    phrase: '中天弦月的光芒',
    workTitle: '龍瑛宗〈植有木瓜樹的小鎮〉',
    source: '1937 年・經典代表作',
    excerpt: '「靜靜地吸取著這時中天弦月的光芒，把薄薄的樹影投射在地上。」',
    motif: 'moon',
    moodNote: '銀白弦月映出淡淡樹影，展現龍瑛宗纖細唯美的光影筆觸。',
  },
  {
    id: 'phrase-4',
    slotLabel: '四 · 山嵐清曉',
    phrase: '晨陽，寂靜清澄',
    workTitle: '龍瑛宗〈白色的山脈〉',
    source: '1941 年・短篇小說',
    excerpt: '「外面照著晨陽，寂靜清澄。」',
    motif: 'bamboo',
    moodNote: '山城破曉時分的微光與安靜，宛如一杯初泡的北埔清茶。',
  },
  {
    id: 'phrase-5',
    slotLabel: '五 · 凝望悸動',
    phrase: '心蕩神馳',
    workTitle: '龍瑛宗〈植有木瓜樹的小鎮〉',
    source: '1937 年・經典代表作',
    excerpt: '「凝望著無窮的逐漸深邃的青磁色天空，心蕩神馳。」',
    motif: 'book',
    moodNote: '抬頭仰望無垠秋空時，內心被美感深深觸動的剎那。',
  },
];

export type CoasterThemeId =
  | 'celadon'
  | 'paleYellow'
  | 'madder'
  | 'amber'
  | 'vermilion'
  | 'mouseGrey';

export interface CoasterTheme {
  id: CoasterThemeId;
  /** 與龍瑛宗文本原句完全一致的色彩名稱 */
  name: string;
  /** 出處作品 */
  workTitle: string;
  /** 龍瑛宗使用該顏色的原文摘句 */
  colorExcerpt: string;
  /** 預覽小圓色票 */
  swatchHex: string;
  /** 杯墊放射漸層底色（中央→邊緣） */
  bgCenterHex: string;
  bgEdgeHex: string;
  textColor: string;
  subTextColor: string;
  borderColor: string;
  accentColor: string;
  sealTextColor: string;
}

export const COASTER_THEMES: CoasterTheme[] = [
  {
    id: 'celadon',
    name: '青磁色',
    workTitle: '〈植有木瓜樹的小鎮〉',
    colorExcerpt: '「森林上面是清澄的青磁色天空無涯無邊地綿亙著。」',
    swatchHex: '#A7C0B7',
    bgCenterHex: '#EBF2EE',
    bgEdgeHex: '#CEDCD6',
    textColor: '#223632',
    subTextColor: '#4B655F',
    borderColor: '#5B7870',
    accentColor: '#A34232',
    sealTextColor: '#F7F3EA',
  },
  {
    id: 'paleYellow',
    name: '淡黃色',
    workTitle: '〈植有木瓜樹的小鎮〉',
    colorExcerpt: '「透出淡黃色的果實纍纍地密集於樹幹上。」',
    swatchHex: '#E6D29B',
    bgCenterHex: '#FAF4E1',
    bgEdgeHex: '#E8DAB5',
    textColor: '#382A1A',
    subTextColor: '#6D583E',
    borderColor: '#8B7048',
    accentColor: '#A13A2A',
    sealTextColor: '#FAF5E8',
  },
  {
    id: 'madder',
    name: '茜草色',
    workTitle: '〈夜流〉',
    colorExcerpt: '「隨著夕陽的遷移，不知不覺地變成了茜草色。」',
    swatchHex: '#8E4943',
    bgCenterHex: '#7A423D',
    bgEdgeHex: '#562926',
    textColor: '#FAF0E3',
    subTextColor: '#E1C7B6',
    borderColor: '#D1A987',
    accentColor: '#C8644B',
    sealTextColor: '#FFF8EE',
  },
  {
    id: 'amber',
    name: '琥珀色',
    workTitle: '〈蓮霧的庭院〉',
    colorExcerpt: '「琥珀色的啤酒，正映照著當時的月光。」',
    swatchHex: '#9C6D3B',
    bgCenterHex: '#6D4C2D',
    bgEdgeHex: '#462F1A',
    textColor: '#FAF0DC',
    subTextColor: '#E0C8A2',
    borderColor: '#CCA467',
    accentColor: '#B84B38',
    sealTextColor: '#FAF3E6',
  },
  {
    id: 'vermilion',
    name: '朱紅',
    workTitle: '〈黃家〉',
    colorExcerpt: '「朱紅蠟燭的光炎搖晃著。」',
    swatchHex: '#A63D31',
    bgCenterHex: '#963B30',
    bgEdgeHex: '#6D251D',
    textColor: '#FBF2E6',
    subTextColor: '#E9D0C1',
    borderColor: '#DBB886',
    accentColor: '#2D3A36',
    sealTextColor: '#FBF2E6',
  },
  {
    id: 'mouseGrey',
    name: '老鼠色',
    workTitle: '〈夜流〉',
    colorExcerpt: '「變成了茜草色，而逐漸形成老鼠色。」',
    swatchHex: '#6E7676',
    bgCenterHex: '#555D5D',
    bgEdgeHex: '#373D3D',
    textColor: '#F3EFE6',
    subTextColor: '#C8D0CC',
    borderColor: '#ABB9B3',
    accentColor: '#BF5543',
    sealTextColor: '#F7F3EA',
  },
];
