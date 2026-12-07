/**
 * 品味北埔：龍瑛宗的時光解密檔案 — 活動文案與關卡設定集中檔
 * 方便主辦方未來集中校對與更新所有站點文案、路線提醒與遊戲內容。
 */

export type StationId = 1 | 2 | 3 | 4 | 5 | 6;

export interface StationMeta {
  id: StationId;
  orderLabel: string;
  name: string;
  shortName: string;
  sealChar: string;
  stageTitle: string;
  subtitle: string;
  taskSummary: string;
  interactiveLabel: string;
  souvenir: string;
  stampCondition: string;
  scheduleType: 'fixed-start-end' | 'fixed-booking' | 'flexible';
  scheduleNote: string;
  mapPos: { x: number; y: number }; // 百分比座標，對齊水墨北埔地圖
}

/**
 * 關卡解鎖規則：
 * 1. 第一站「龍瑛宗文學館」須放在第一個關卡破關並蓋章。
 * 2. 完成第一站後不需依照順序，可自由選擇任一未完成關卡挑戰。
 * 3. 完成一關才可以解鎖下一關：進入某關挑戰後，需先完成並蓋章該關卡，方可解鎖其餘未完成關卡。
 */
export function isStationUnlocked(
  id: StationId,
  completedStations: StationId[],
  inProgressStationId: StationId | null
): boolean {
  if (completedStations.includes(id)) return true;
  if (!completedStations.includes(1)) {
    return id === 1;
  }
  if (
    inProgressStationId !== null &&
    !completedStations.includes(inProgressStationId)
  ) {
    return id === inProgressStationId;
  }
  return true;
}

export function getStationLockReason(
  completedStations: StationId[],
  inProgressStationId: StationId | null
): { shortText: string; detailText: string; requiredStationId: StationId } {
  if (!completedStations.includes(1)) {
    return {
      shortText: '先完成第 1 站文學館',
      detailText:
        '請先完成第一站「龍瑛宗文學館」並蓋下套色印章，即可不依順序自由解鎖其餘關卡！',
      requiredStationId: 1,
    };
  }
  const activeId =
    inProgressStationId !== null &&
    !completedStations.includes(inProgressStationId)
      ? inProgressStationId
      : 1;
  const activeStation = STATIONS.find((s) => s.id === activeId);
  return {
    shortText: `先完成「${activeStation?.shortName ?? '目前關卡'}」`,
    detailText: `完成一關才可以解鎖下一關！請先完成進行中的「${activeStation?.name ?? '目前關卡'}」並蓋章，即可自由選擇下一關。`,
    requiredStationId: activeId,
  };
}

export const STATIONS: StationMeta[] = [
  {
    id: 1,
    orderLabel: '第一站',
    name: '龍瑛宗文學館',
    shortName: '文學館',
    sealChar: '文',
    stageTitle: '心靈叩問',
    subtitle: '起點／終點・文學分身探尋',
    taskSummary: '進行龍瑛宗〈黃家〉情境性格測驗，從夢想與現實的拉扯中，尋找自己的文學分身。',
    interactiveLabel: '〈黃家〉情境測驗 × 五款人物角色卡',
    souvenir: '專屬角色卡（若彰／若麗／黃母／黃父／秋鶯）',
    stampCondition: '於龍瑛宗文學館完成〈黃家〉情境互動測驗，經現場工作人員確認後蓋章。',
    scheduleType: 'fixed-start-end',
    scheduleNote: '活動集合起點與最終返回兌獎終點（需依場次規定時間集合與返回）',
    mapPos: { x: 20.5, y: 28 },
  },
  {
    id: 2,
    orderLabel: '第二站',
    name: '慈天宮',
    shortName: '慈天宮',
    sealChar: '祈',
    stageTitle: '時光祈願・抽籤解籤',
    subtitle: '信仰中心・祈願與詩籤寓意',
    taskSummary: '認識北埔的信仰文化，體驗傳統抽籤及解籤文化，從詩籤文字中閱讀寓意與平靜。',
    interactiveLabel: '線上抽籤筒搖籤 × 詩籤解讀 × 電子祈福籤',
    souvenir: '慈天宮建築插畫祈福小卡',
    stampCondition: '走訪慈天宮認識地方信仰並完成祈願體驗，由現場工作人員確認後蓋章。',
    scheduleType: 'flexible',
    scheduleNote: '可依個人步調彈性探索（請留意建築預約時段）',
    mapPos: { x: 64, y: 63 },
  },
  {
    id: 3,
    orderLabel: '第三站',
    name: '三十九號北埔擂茶',
    shortName: '北埔擂茶',
    sealChar: '茶',
    stageTitle: '研磨時光',
    subtitle: '客家飲食・親手研磨茶香',
    taskSummary: '親手體驗擂茶 DIY，透過研磨茶葉與五穀的過程，品味客家飲食文化與地方生活。',
    interactiveLabel: '擂茶 DIY 研磨體驗 × 客製名字文學杯墊',
    souvenir: '參與者自行挑選詞語的專屬杯墊',
    stampCondition: '完成擂茶體驗與詞語杯墊挑選，由合作店家或現場工作人員確認後蓋章。',
    scheduleType: 'flexible',
    scheduleNote: '可依個人步調彈性探索（自由闖關體驗費用依現場規定自理）',
    mapPos: { x: 45, y: 71 },
  },
  {
    id: 4,
    orderLabel: '第四站',
    name: '鄒記菜包',
    shortName: '鄒記菜包',
    sealChar: '粄',
    stageTitle: '舌尖記憶',
    subtitle: '米食滋味・家庭與時代映照',
    taskSummary: '品嚐客家米食，認識「豬籠粄」由來，思考食物如何反映文學中的家庭生活與時代背景。',
    interactiveLabel: '客家菜包手作故事 × 米食票選 × 造型貼紙',
    souvenir: '北埔客家米食造型貼紙',
    stampCondition: '認識並品嚐北埔客家米食文化，由合作店家或工作人員確認後蓋章。',
    scheduleType: 'flexible',
    scheduleNote: '可依個人步調彈性探索（自由闖關消費依現場規定自理）',
    mapPos: { x: 35, y: 31 },
  },
  {
    id: 5,
    orderLabel: '第五站',
    name: '姜阿新洋樓、金廣福公館',
    shortName: '古蹟雙館',
    sealChar: '磚',
    stageTitle: '磚瓦對照',
    subtitle: '預約參訪・地方發展與時代縮影',
    taskSummary: '將〈黃家〉文本中的社會環境，與姜阿新洋樓、金廣福公館承載的地方發展進行對照。',
    interactiveLabel: '黑白舊影與修繕新貌實景滑動對照',
    souvenir: '歷史建築手繪明信片',
    stampCondition: '依預約時段完成歷史建築參訪與對照觀察，由現場工作人員確認後蓋章。',
    scheduleType: 'fixed-booking',
    scheduleNote: '固定預約時段參訪，請務必準時前往，切勿錯過預約時間',
    mapPos: { x: 60, y: 44 },
  },
  {
    id: 6,
    orderLabel: '第六站',
    name: '鄧南光影像紀念館',
    shortName: '影像館',
    sealChar: '影',
    stageTitle: '影像尋寶',
    subtitle: '光影交會・新舊街景快門對照',
    taskSummary: '根據老照片線索，在現代街景中尋找相似角落，按下快門拍下跨越時空的新舊對比照。',
    interactiveLabel: '老照片街景解謎 × 相機快門拍攝現代街景',
    souvenir: '復古底片造型鑰匙圈',
    stampCondition: '完成街景影像尋寶並拍下新舊對照畫面，由現場工作人員確認後蓋章。',
    scheduleType: 'flexible',
    scheduleNote: '可依個人步調彈性探索，完成後請返回龍瑛宗文學館',
    mapPos: { x: 51, y: 86 },
  },
];

// 第一站：〈黃家〉五位人物角色設定與簡短情境測驗
export type CharacterId =
  | 'ruozhang'
  | 'ruoli'
  | 'huangmu'
  | 'huangfu'
  | 'qiuying';

export const CHARACTER_ORDER: CharacterId[] = [
  'ruozhang',
  'ruoli',
  'huangmu',
  'huangfu',
  'qiuying',
];

export type CharacterIconKey =
  | 'scale'
  | 'feather'
  | 'shield'
  | 'landmark'
  | 'heart';

export interface QuizOption {
  stanceTitle: string;
  archetypeCue: string;
  label: string;
  tendency: CharacterId;
  weight?: number;
}

export interface QuizQuestion {
  id: string;
  question: string;
  contextHint: string;
  options: QuizOption[];
}

export const LITERARY_QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: 'q1',
    question: '理想與現實衝突時，你會先怎麼選？',
    contextHint: '當心中的憧憬與眼前生計難以兩全，你最先啟動哪一種思考與行動？',
    options: [
      {
        stanceTitle: '權衡代價，走穩妥可行之路',
        archetypeCue: '理性守衡',
        label: '先冷靜評估手邊條件與風險，在理想與現實之間尋求折衷，先穩住日常根基。',
        tendency: 'ruozhang',
        weight: 2,
      },
      {
        stanceTitle: '忠於靈魂，不向現實低頭',
        archetypeCue: '浪漫執夢',
        label: '即使前路艱難、旁人反對，也要替藝術與內心憧憬拚一次，不願被日常磨平。',
        tendency: 'ruoli',
        weight: 2,
      },
      {
        stanceTitle: '顧全溫飽，果斷攔阻空想',
        archetypeCue: '傳統護家',
        label: '一家人能不能吃飽穿暖最重要，絕不允許為了不切實際的夢想動搖家計。',
        tendency: 'huangmu',
        weight: 2,
      },
      {
        stanceTitle: '克己積累，慢慢築起安穩',
        archetypeCue: '謹慎自律',
        label: '不走捷徑也不盲目冒險，寧可省吃儉用、一步一腳印儲蓄，換來長久立足之地。',
        tendency: 'huangfu',
        weight: 2,
      },
      {
        stanceTitle: '成全彼此，默默退讓承接',
        archetypeCue: '柔韌共情',
        label: '先把自己的渴望收進心底，優先體諒家人的難處，願以溫柔忍耐換取家中平安。',
        tendency: 'qiuying',
        weight: 2,
      },
    ],
  },
  {
    id: 'q2',
    question: '家人陷入困境或爭執時，你最像哪一種反應？',
    contextHint: '屋簷下氣氛緊繃、意見相左的時刻，你習慣扮演什麼樣的角色？',
    options: [
      {
        stanceTitle: '嘴上嚴詞急責，暗地奔走照料',
        archetypeCue: '傳統護家',
        label: '當面氣急敗壞地念叨管教，心裡卻片刻放不下，深夜仍摸黑出門尋找與操心。',
        tendency: 'huangmu',
        weight: 2,
      },
      {
        stanceTitle: '靜靜退到角落，柔聲安撫照護',
        archetypeCue: '柔韌共情',
        label: '不願火上加油，選擇默默承受委屈，等風暴稍歇再細心端茶遞水、照顧所愛之人。',
        tendency: 'qiuying',
        weight: 2,
      },
      {
        stanceTitle: '抽離情緒失控，設法穩住秩序',
        archetypeCue: '理性守衡',
        label: '先釐清眼下最迫切的實際問題，設法把混亂的場面拉回理性與可收拾的軌道。',
        tendency: 'ruozhang',
        weight: 2,
      },
      {
        stanceTitle: '倍感壓抑窒息，渴望掙脫遠離',
        archetypeCue: '浪漫執夢',
        label: '覺得沉重家務與無解爭吵困住了靈魂，內心強烈渴望擺脫束縛、逃往自由遠方。',
        tendency: 'ruoli',
        weight: 2,
      },
      {
        stanceTitle: '獨自暗暗憂心，以身作則勸勉',
        archetypeCue: '謹慎自律',
        label: '反覆思量家族未來的隱憂，在沉默中咬牙扛起壓力，輕聲提醒家人守分安穩。',
        tendency: 'huangfu',
        weight: 2,
      },
    ],
  },
  {
    id: 'q3',
    question: '面對生計與金錢，你最接近哪種態度？',
    contextHint: '在資源有限的山城歲月裡，你如何看待「錢財、信用與生活品質」？',
    options: [
      {
        stanceTitle: '恪守誠信不投機，滴水穿石儲蓄',
        archetypeCue: '謹慎自律',
        label: '做人做事絕不取巧欺瞞，一分一毫實打實賺來、節省下來，才能睡得安穩踏實。',
        tendency: 'huangfu',
        weight: 2,
      },
      {
        stanceTitle: '精打細算守家底，想方設法貼補',
        archetypeCue: '傳統護家',
        label: '對每筆開銷斤斤計較、死守老本，只要能讓家裡多點進帳，再辛苦也願張羅。',
        tendency: 'huangmu',
        weight: 2,
      },
      {
        stanceTitle: '重精神輕物質，不願為五斗米折腰',
        archetypeCue: '浪漫執夢',
        label: '金錢只是維生工具，若為了計較柴米油鹽而失去浪漫與審美，活著便沒了滋味。',
        tendency: 'ruoli',
        weight: 2,
      },
      {
        stanceTitle: '甘於簡樸自守，只求身邊人無恙',
        archetypeCue: '柔韌共情',
        label: '對物質享受毫無奢求，只要丈夫孩子平安健康，自己再清苦委屈也能甘之如飴。',
        tendency: 'qiuying',
        weight: 2,
      },
      {
        stanceTitle: '務實盤算收支，維持體面與平衡',
        archetypeCue: '理性守衡',
        label: '既不盲目揮霍也不過度苦行，會按現實條件規劃份內收入，讓生活維持穩定節奏。',
        tendency: 'ruozhang',
        weight: 2,
      },
    ],
  },
  {
    id: 'q4',
    question: '若置身微雨山城老屋，哪句話最貼近你？',
    contextHint: '窗外細雨敲打黑瓦木廊，下列哪一種人生信念最能映照你的內心？',
    options: [
      {
        stanceTitle: '清醒看懂限制，走出務實活路',
        archetypeCue: '理性守衡',
        label: '「認清時代的重量並非認輸，而是在理想與現實之間，替自己找出一條走得下去的路。」',
        tendency: 'ruozhang',
        weight: 2,
      },
      {
        stanceTitle: '苦守數十年心願，只盼家業安穩',
        archetypeCue: '謹慎自律',
        label: '「只要腳踏實地、守信節儉，就算花上三十年，也要替家人築起一片遮風避雨的天地。」',
        tendency: 'huangfu',
        weight: 2,
      },
      {
        stanceTitle: '把深情藏進沉默，溫柔守候所愛',
        archetypeCue: '柔韌共情',
        label: '「不必說出口的疼惜最長久，哪怕退在微光角落，我依然會安靜守護最在乎的人。」',
        tendency: 'qiuying',
        weight: 2,
      },
      {
        stanceTitle: '守住心中火種，不甘向平庸妥協',
        archetypeCue: '浪漫執夢',
        label: '「山城再沉悶，我心裡仍留著一盞不肯熄滅的理想微光，渴望看見更遼闊的世界。」',
        tendency: 'ruoli',
        weight: 2,
      },
      {
        stanceTitle: '拚盡一身氣力，撐住這個家門',
        archetypeCue: '傳統護家',
        label: '「嘴上雖說得狠，心裡卻句句都是牽掛；無論風雨多大，這個家我說什麼都要扛到底。」',
        tendency: 'huangmu',
        weight: 2,
      },
    ],
  },
];

export interface CharacterTraitDetail {
  title: string;
  detail: string;
}

export interface CharacterProfile {
  id: CharacterId;
  name: string;
  relationLabel: string;
  sealLabel: string;
  archetypeTitle: string;
  archetypeTagline: string;
  iconKey: CharacterIconKey;
  themeColor: string;
  themeTint: string;
  keywords: [string, string, string];
  thinkingStyle: string;
  coreValue: string;
  actionTendency: string;
  roleTag: string;
  shortDesc: string;
  traits: string[];
  traitDetails: CharacterTraitDetail[];
  tendencySummary: string;
  literaryNote: string;
}

export const CHARACTER_PROFILES: Record<CharacterId, CharacterProfile> = {
  ruozhang: {
    id: 'ruozhang',
    name: '若彰',
    relationLabel: '黃家青年',
    sealLabel: '務實',
    archetypeTitle: '現實權衡者',
    archetypeTagline: '理性守衡型',
    iconKey: 'scale',
    themeColor: '#26536E',
    themeTint: '#EBF2F6',
    keywords: ['現實評估', '秩序思維', '折衷求穩'],
    thinkingStyle: '先盤點眼前限制與可行條件，以客觀利弊取代情緒衝動。',
    coreValue: '生活穩定、日常秩序與能夠長久落地的務實選擇。',
    actionTendency: '面對理想與現實衝突時，傾向適度調整期待、先站穩腳跟。',
    roleTag: '面對殘酷現實的務實青年',
    shortDesc:
      '你在理想與現實之間保持清醒，懂得掂量生活的重量，願意以踏實的步伐撐起日常。',
    traits: ['面對現實', '重視生活穩定', '傾向在理想與現實之間做出妥協'],
    traitDetails: [
      {
        title: '面對現實、重視穩定',
        detail: '清楚看見環境與生計的限制，優先考量能長久安身立命的實際道路。',
      },
      {
        title: '在拉扯中尋求平衡',
        detail: '面對理想與現實的衝突時，傾向做出務實妥協，不讓生活失衡。',
      },
    ],
    tendencySummary: '優先考量現實條件與安穩基礎，在拉扯中尋找可行之路。',
    literaryNote:
      '出自龍瑛宗作品〈黃家〉角色互動設定，映照時代壓力下的務實選擇。',
  },
  ruoli: {
    id: 'ruoli',
    name: '若麗',
    relationLabel: '黃家青年',
    sealLabel: '理想',
    archetypeTitle: '理想追光者',
    archetypeTagline: '浪漫執夢型',
    iconKey: 'feather',
    themeColor: '#8B324B',
    themeTint: '#F7ECEF',
    keywords: ['藝術直覺', '精神自由', '拒絕妥協'],
    thinkingStyle: '以內在感受與審美理想為羅盤，追問生命是否活出靈魂價值。',
    coreValue: '藝術純粹、心靈自由與忠於自我的夢想追求。',
    actionTendency: '即便承受誤解與現實壓力，仍渴望衝破束縛、堅持心中所愛。',
    roleTag: '懷抱藝術理想的浪漫主義者',
    shortDesc:
      '你對美與夢想保有敏銳感受，即使現實有所侷限，依然渴望替心靈留下一片純粹天地。',
    traits: ['浪漫理想', '重視內心追求', '傾向堅持自己的理想'],
    traitDetails: [
      {
        title: '浪漫理想、重視內心追求',
        detail: '對藝術與遠方懷抱強烈憧憬，不願只為柴米油鹽消磨靈魂。',
      },
      {
        title: '傾向堅持自我理想',
        detail: '即使身處現實壓力與家人反對之中，依然渴望追逐心中的夢想。',
      },
    ],
    tendencySummary: '追隨內心渴望與藝術情懷，不願輕易向現實低頭。',
    literaryNote:
      '出自龍瑛宗作品〈黃家〉角色互動設定，映照對理想與精神自由的嚮往。',
  },
  huangmu: {
    id: 'huangmu',
    name: '黃母',
    relationLabel: '母親',
    sealLabel: '守家',
    archetypeTitle: '家計守護者',
    archetypeTagline: '傳統果決型',
    iconKey: 'shield',
    themeColor: '#A83E2B',
    themeTint: '#F9EFEA',
    keywords: ['護家優先', '經驗法則', '刀子嘴豆腐心'],
    thinkingStyle: '以一家溫飽、眼前安危與傳統習俗作為最直接的判斷準則。',
    coreValue: '守住家底、家人平安與代代流傳的生活信念。',
    actionTendency: '言語直率強硬、第一時間攔阻冒險，背後卻勞心勞力奔走照料。',
    roleTag: '務實苦撐、嘴硬心軟的傳統母親',
    shortDesc:
      '你把一家溫飽扛在肩上，雖固守傳統觀念、言語嚴厲，字句背後卻藏著放不下的深切母愛。',
    traits: ['務實節儉、苦撐家計', '傳統信仰、固執排斥西醫', '愛子心切、勞心勞力'],
    traitDetails: [
      {
        title: '務實節儉、苦撐家計',
        detail:
          '深刻體會生活無著的危機，堅決反對若麗賣田去東京的空想；為了貼補家用想買縫衣機幫村民縫補賺錢，卻因不識字而輕信他人遭到詐騙。',
      },
      {
        title: '傳統迷信、固執排斥西醫',
        detail:
          '遇事習慣求神問卜，孫子貞尉生病時，寧願聽信卜者張先生與神明指示（放生、喝香灰）及民間偏方，也不願讓孫子住進西醫院。',
      },
      {
        title: '愛子心切、勞心勞力',
        detail:
          '嘴上常痛罵若麗是「酒鬼無賴」，氣極時甚至在祖先牌位前咒他，但每逢若麗深夜未歸仍摸黑出門尋找，對孫子貞尉也極為疼愛。',
      },
    ],
    tendencySummary: '以守住家計與傳統信念為先，勞心勞力牽掛著家中每一個人。',
    literaryNote:
      '出自龍瑛宗〈黃家〉中的母親形象，刻畫貧困年代裡傳統婦女撐持家庭的矛盾與深情。',
  },
  huangfu: {
    id: 'huangfu',
    name: '黃父',
    relationLabel: '父親',
    sealLabel: '篤實',
    archetypeTitle: '篤實築基者',
    archetypeTagline: '謹慎自律型',
    iconKey: 'landmark',
    themeColor: '#6E4B2A',
    themeTint: '#F4EFE7',
    keywords: ['謹慎保守', '恪守誠信', '長期儲蓄'],
    thinkingStyle: '步步設防、反覆衡量長期風險，堅信信用與累積勝過僥倖。',
    coreValue: '誠信立身、滴水穿石與替後代置產安家的長遠承諾。',
    actionTendency: '極度克己節儉、拒絕任何投機，以數十年耐心慢慢築起家業。',
    roleTag: '讀書人出身、謹慎刻苦的誠信父親',
    shortDesc:
      '你行事小心謹慎、恪守誠信，寧可一點一滴苦心儲蓄，也要替家人換來一方安穩立足之地。',
    traits: ['讀書人出身、謹慎保守', '極度節儉、勤勞刻苦', '重誠信但略顯神經質'],
    traitDetails: [
      {
        title: '讀書人出身、謹慎保守',
        detail:
          '原是讀書人，因在荒蕪山村無法過日子才改行經商；個性小心翼翼，不敢做投機生意，只靠實地實收小錢慢慢儲蓄。',
      },
      {
        title: '極度節儉、勤勞刻苦',
        detail:
          '為了存錢買田讓家眷平安過日，在日常飲食與婚喪花費上節省到極致，花費三十年終於達成宿願並送長子進中學，卻在緊張感鬆弛後匆忙離世。',
      },
      {
        title: '重誠信但略顯神經質',
        detail:
          '做生意從不欺騙顧客，但看到別人發橫財時，會神經質地嘲笑自己並自言自語安慰孩子。',
      },
    ],
    tendencySummary: '腳踏實地、守分重信，以長年克己節儉換取家眷安穩。',
    literaryNote:
      '出自龍瑛宗〈黃家〉中的父親形象，映照舊時代讀書人轉為小商人的艱辛與執念。',
  },
  qiuying: {
    id: 'qiuying',
    name: '秋鶯',
    relationLabel: '若麗之妻',
    sealLabel: '柔韌',
    archetypeTitle: '靜水承愛者',
    archetypeTagline: '柔韌共情型',
    iconKey: 'heart',
    themeColor: '#2E6A52',
    themeTint: '#ECF4F0',
    keywords: ['細膩共情', '柔韌承接', '無聲守護'],
    thinkingStyle: '先感知他人脆弱與苦衷，習慣把關係和諧放在自我委屈之前。',
    coreValue: '無聲陪伴、家人平安與不離不棄的溫柔深情。',
    actionTendency: '身處衝突時選擇退讓包容，以持久細膩的照料承接生活風雨。',
    roleTag: '溫順隱忍、重情慈愛的鄉村婦女',
    shortDesc:
      '你習慣把委屈留給自己、把溫柔留給所愛之人，在寂靜角落裡以無聲的愛承接生命風雨。',
    traits: ['溫順隱忍、逆來順受', '重情深愛、慈愛溫柔'],
    traitDetails: [
      {
        title: '溫順隱忍、逆來順受',
        detail:
          '鄉下不識字的傳統婦女，面對丈夫酒後的拳腳相向與言語羞辱，總是戰戰兢兢地默默承受，如同濃深的影子般退縮在角落生活。',
      },
      {
        title: '重情深愛、慈愛溫柔',
        detail:
          '儘管飽受丈夫嫌棄與家暴，仍以充滿愛情的眼神照顧泥醉的若麗；對重病的兒子貞尉更是溫柔呵護、細心照料。',
      },
    ],
    tendencySummary: '以深沉的包容、隱忍與母愛默默守候家庭與所愛之人。',
    literaryNote:
      '出自龍瑛宗〈黃家〉中的秋鶯形象，呈現傳統農村女性在時代與婚姻困境下的溫柔與堅忍。',
  },
};

// 第三站：擂茶 DIY 材料與工具資料
export interface LeiChaIngredient {
  id: 'tea' | 'sesame' | 'peanut' | 'grains';
  name: string;
  subtitle: string;
  description: string;
  color: string;
}

export const LEICHA_INGREDIENTS: LeiChaIngredient[] = [
  {
    id: 'tea',
    name: '北埔茶葉',
    subtitle: '清香基底',
    description: '取綠茶或東方美人等在地好茶為底，研磨後釋放溫潤茶韻，是擂茶的靈魂所在。',
    color: '#3A5F46',
  },
  {
    id: 'sesame',
    name: '黑白芝麻',
    subtitle: '醇厚脂香',
    description: '芝麻經擂棒反覆壓磨會慢慢出油，將細粉凝聚成綿密茶膏，香氣格外濃郁。',
    color: '#3D352E',
  },
  {
    id: 'peanut',
    name: '焙香花生',
    subtitle: '甘甜飽滿',
    description: '烘焙花生帶來溫熱堅果香氣與天然油脂，讓茶湯入口更加滑順回甘。',
    color: '#C79B63',
  },
  {
    id: 'grains',
    name: '綜合五穀',
    subtitle: '客家飽足',
    description: '昔日客家先民將五穀雜糧與茶同磨，既可款待賓客，也是農忙時補充體力的日常飲品。',
    color: '#9F7E52',
  },
];

// 第四站：客家菜包（豬籠粄）手作步驟與由來故事
export interface CaibaoStep {
  stepNumber: number;
  title: string;
  actionLabel: string;
  storyTitle: string;
  storyText: string;
  instruction: string;
}

export const CAIBAO_STEPS: CaibaoStep[] = [
  {
    stepNumber: 1,
    title: '揉製米糰',
    actionLabel: '揉勻米糰',
    storyTitle: '米香裡的客家日常',
    storyText:
      '客家先民以稻米為主食，將糯米與在來米浸泡磨漿、壓乾成「粄脆」，再細心揉成柔軟彈牙的外皮；若拌入艾草或鼠麴草，便成了清香翠綠的草仔粿。',
    instruction: '點擊揉製米糰，將米漿粄脆揉成光潤柔韌的圓皮。',
  },
  {
    stepNumber: 2,
    title: '包入鹹香內餡',
    actionLabel: '舀入蘿蔔絲餡',
    storyTitle: '惜物入菜的家庭滋味',
    storyText:
      '北埔菜包內餡常見曬乾或現刨的蘿蔔絲、香菇、蝦米與油蔥酥慢炒入味。物資樸實的年代裡，一家人圍坐炒餡包粄，每一口都是家鄉與親情的記憶。',
    instruction: '將炒香的蘿蔔絲與香菇內餡滿滿包入米皮中央。',
  },
  {
    stepNumber: 3,
    title: '捏出「豬籠」形狀',
    actionLabel: '捏合豬籠稜線',
    storyTitle: '菜包由來：為什麼又叫「豬籠粄」？',
    storyText:
      '客家話稱菜包為「豬籠粄」。因為收口時會將米皮捏成中間圓鼓、兩端微尖、上方帶一道挺立稜線的模樣，外型酷似早年農村用來裝運小豬仔的竹編「豬籠」，象徵著家戶豐收富足、五穀豐登的吉祥祝願！',
    instruction: '沿著邊緣細細捏合收口，塑出挺立飽滿的傳統「豬籠」輪廓。',
  },
  {
    stepNumber: 4,
    title: '墊葉入籠蒸熟',
    actionLabel: '掀開熱氣蒸籠',
    storyTitle: '熱騰騰的時代印記',
    storyText:
      '將捏好的豬籠粄放在柚子葉或蕉葉上入鍋蒸熟，掀蓋瞬間米香與葉香四溢。無論年節祭祖、農忙點心或款待遠客，這份掌心裡的溫熱，正是客家飲食文化的縮影。',
    instruction: '放上清香柚葉蒸熟出爐，感受熱氣騰騰的北埔米食記憶！',
  },
];

export interface HakkaRiceCake {
  id: string;
  name: string;
  alias: string;
  desc: string;
  flavorTag: string;
  baseVotes: number;
}

export const HAKKA_RICE_CAKES: HakkaRiceCake[] = [
  {
    id: 'caibao-white',
    name: '白色客家菜包',
    alias: '豬籠粄',
    desc: '純白Q彈米皮包覆爆香蘿蔔絲、香菇與油蔥，經典耐吃。',
    flavorTag: '鹹香蘿蔔絲',
    baseVotes: 42,
  },
  {
    id: 'caozaiguo',
    name: '艾草草仔粿',
    alias: '青草粄',
    desc: '揉入山間艾草清香，翠綠軟糯，帶著淡淡青草回甘。',
    flavorTag: '山野艾草香',
    baseVotes: 38,
  },
  {
    id: 'hongguiban',
    name: '客家紅龜粄',
    alias: '節慶吉粄',
    desc: '壓印吉祥龜甲紋樣，內餡甜香綿密，承載節慶祝福。',
    flavorTag: '紅豆甜餡',
    baseVotes: 24,
  },
  {
    id: 'shuiban',
    name: '傳統水粄',
    alias: '碗粿',
    desc: '滑嫩在來米碗糕鋪上菜脯、豆乾丁與蒜蓉，樸實好滋味。',
    flavorTag: '鹹香菜脯',
    baseVotes: 29,
  },
];

// 第六站：鄧南光影像紀念館尋寶線索（嚴格標示為老照片示意圖，非鄧南光原作）
export interface StreetClue {
  id: string;
  x: number;
  y: number;
  title: string;
  oldNote: string;
  modernNote: string;
}

export const STREET_CLUES: StreetClue[] = [
  {
    id: 'clue-arch',
    x: 56,
    y: 36,
    title: '紅磚拱廊',
    oldNote: '老照片中的層層紅磚拱門，是北埔老街遮風避雨的通道，見證早年茶業與市集往來。',
    modernNote: '今日紅磚拱廊依舊佇立，陽光穿過磚縫，串起旅人與在地日常的對話。',
  },
  {
    id: 'clue-bike',
    x: 38,
    y: 72,
    title: '老鐵馬與石板路',
    oldNote: '停靠在斑駁磚牆旁的腳踏車，勾勒出山城慢步調的通勤與街坊記憶。',
    modernNote: '老石板巷弄轉為茶館與綠意盆栽相伴的散步廊道，昔日韻味仍在腳下延伸。',
  },
  {
    id: 'clue-door',
    x: 84,
    y: 52,
    title: '木格拉門店面',
    oldNote: '一格格手推木板門後，曾是雜貨商行與鄰里寒暄的生活舞台。',
    modernNote: '修整後的木作店面掛上溫潤燈籠，延續著北埔老屋特有的溫度。',
  },
];

// 參與方式設定（嚴格依據指示文字）
export const PARTICIPATION_MODES = {
  full: {
    id: 'full' as const,
    title: '完整走讀',
    kicker: '深度體驗・限量禮盒資格',
    shortDesc: '事先報名固定場次，跟隨完整路線與預約時段參訪古蹟，集滿六章返回兌換限量禮盒。',
    highlights: [
      '需事先報名',
      '可選擇上午場 09:00–12:30 或下午場 13:30–17:00',
      '每場預計 16–25 人',
      '有完整活動體驗及固定集合、結束時間',
      '歷史建築參訪需依照預約時段前往',
      '集滿六枚印章，並於規定時間內返回龍瑛宗文學館，即符合限量文學與北埔文化禮盒兌換資格',
    ],
    detailNotice:
      '完整走讀強調團體起終點節奏與古蹟預約參訪，其餘站點可依步調彈性漫遊；請務必留意古蹟預約時段與返回龍瑛宗文學館的規定時間。',
  },
  free: {
    id: 'free' as const,
    title: '自由闖關',
    kicker: '彈性漫遊・輕鬆體驗',
    shortDesc: '免事先報名，領取北埔文學通行證後依自身步調走訪各站，完成任務即可獲得各站紀念小物。',
    highlights: [
      '不需事先報名',
      '可領取北埔文學通行證，自行前往各站',
      '依照自己的步調探索，不強制安排每站停留時間',
      '各店家的體驗費用依現場規定自行支付',
      '完成各站任務可領取對應紀念小物',
      '不具有完整走讀活動的限量禮盒兌換資格',
    ],
    detailNotice:
      '自由闖關適合想隨興漫遊北埔的旅人，各合作店家體驗或餐飲費用請依現場規定自行支付；本方式不含完整走讀之限量禮盒兌換資格。',
  },
};

export const GIFT_BOX_ITEMS = [
  { name: '客家布藝', desc: '承載山城花布與織紋溫度的典藏小物' },
  { name: '北埔主題明信片', desc: '留存北埔老街、古蹟與山城光影的紙上風景' },
  { name: '文學紀念卡', desc: '呼應龍瑛宗文學意境的限定典藏卡' },
  { name: '北埔文化紀念品', desc: '結合地方風土與品味北埔主題的文化精選' },
];
