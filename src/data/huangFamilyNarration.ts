export interface NarrationCue {
  id: string;
  startSec: number;
  endSec: number;
  text: string;
}

export const HUANG_FAMILY_VIDEO_URL =
  '/assets/aistudio/________AI____3be91070.mp4?v=2';

export const HUANG_FAMILY_WEB_VIDEO_URL =
  '/assets/aistudio/________AI____3be91070.mp4?v=2';

export const HUANG_FAMILY_POSTER_URL =
  '/assets/aistudio/huang_family_poster.webp';

export const HUANG_FAMILY_MALE_NARRATION_URL =
  '/assets/aistudio/huang_family_narration_male.mp3?v=3';

export const HUANG_FAMILY_FEMALE_NARRATION_URL =
  '/assets/aistudio/huang_family_narration_female.mp3?v=3';

/**
 * 46 frame-accurate subtitle lines verified against 1fps video frames (00:00 - 02:30).
 * Used for real-time narration manuscript display and smooth background music ducking.
 */
export const HUANG_FAMILY_CUES: NarrationCue[] = [
  { id: 'L01', startSec: 0.7, endSec: 3.6, text: '早年的台灣山村，枇杷庄。' },
  { id: 'L02', startSec: 3.7, endSec: 5.6, text: '慈雲宮前的老榕樹下，' },
  { id: 'L03', startSec: 5.7, endSec: 7.6, text: '日子像在午睡。' },
  { id: 'L04', startSec: 7.8, endSec: 9.7, text: '黃家就住在這裡。' },
  { id: 'L05', startSec: 9.8, endSec: 13.6, text: '父親一生節儉，攢錢買下田地，' },
  { id: 'L06', startSec: 13.7, endSec: 15.6, text: '供長子若麗讀中學。' },
  { id: 'L07', startSec: 15.8, endSec: 17.7, text: '不久便過世了。' },
  { id: 'L08', startSec: 17.8, endSec: 22.7, text: '留下母親、若麗與妻子秋鶯、七歲的貞蔚，' },
  { id: 'L09', startSec: 22.8, endSec: 25.0, text: '還有少年若彰。' },
  { id: 'L10', startSec: 25.8, endSec: 30.5, text: '若麗熱愛音樂，一心想去東京，' },
  { id: 'L11', startSec: 30.8, endSec: 34.6, text: '要母親賣掉田地供他成行，' },
  { id: 'L12', startSec: 34.8, endSec: 36.7, text: '也讓弟弟升學。' },
  { id: 'L13', startSec: 36.9, endSec: 39.6, text: '母親一口回絕。' },
  { id: 'L14', startSec: 39.8, endSec: 46.4, text: '從此若麗酗酒，說是母親摘掉了他的希望。' },
  { id: 'L15', startSec: 46.8, endSec: 49.6, text: '體弱的若彰愛畫畫，' },
  { id: 'L16', startSec: 49.8, endSec: 52.6, text: '立志當肖像畫家。' },
  { id: 'L17', startSec: 52.8, endSec: 56.6, text: '兄弟倆談藝術，也談金錢，' },
  { id: 'L18', startSec: 56.8, endSec: 59.6, text: '誰也說服不了誰。' },
  { id: 'L19', startSec: 60.5, endSec: 61.9, text: '貞蔚病了。' },
  { id: 'L20', startSec: 62.0, endSec: 64.6, text: '西醫說是腎臟炎，' },
  { id: 'L21', startSec: 64.8, endSec: 66.6, text: '最好住院。' },
  { id: 'L22', startSec: 66.8, endSec: 70.5, text: '母親卻只相信卜卦與神明，' },
  { id: 'L23', startSec: 70.7, endSec: 72.1, text: '不肯送醫。' },
  { id: 'L24', startSec: 72.2, endSec: 75.5, text: '若麗與母親爭執不休。' },
  { id: 'L25', startSec: 75.8, endSec: 78.6, text: '貞蔚一天比一天虛弱。' },
  { id: 'L26', startSec: 78.8, endSec: 81.6, text: '若麗仍在外喝酒，' },
  { id: 'L27', startSec: 81.8, endSec: 84.6, text: '被若彰找回家時，' },
  { id: 'L28', startSec: 84.8, endSec: 87.6, text: '醉得一拳打在秋鶯臉上。' },
  { id: 'L29', startSec: 87.8, endSec: 94.5, text: '夜裡，他對病榻上的兒子說出滿心悔恨。' },
  { id: 'L30', startSec: 94.8, endSec: 99.5, text: '貞蔚喊著爸爸，在他懷中斷了氣。' },
  { id: 'L31', startSec: 100.6, endSec: 103.8, text: '若彰前往S市，拜肖像畫家為師。' },
  { id: 'L32', startSec: 104.0, endSec: 107.6, text: '母親買的縫衣機被說是仿冒品。' },
  { id: 'L33', startSec: 107.8, endSec: 112.6, text: '若麗想去理論，卻在裁縫師面前說不出話，' },
  { id: 'L34', startSec: 112.8, endSec: 115.6, text: '走到派出所前也不敢進去。' },
  { id: 'L35', startSec: 115.8, endSec: 117.8, text: '又回頭借酒澆愁。' },
  { id: 'L36', startSec: 118.0, endSec: 121.6, text: '他與小客棧老闆老虎起了衝突，' },
  { id: 'L37', startSec: 121.8, endSec: 126.6, text: '被打倒在地，夜裡昏厥在霧中的冰冷地面。' },
  { id: 'L38', startSec: 126.8, endSec: 129.6, text: '醫生要他到S市檢查。' },
  { id: 'L39', startSec: 130.6, endSec: 132.8, text: '雨中，若麗抱著舊洋傘，' },
  { id: 'L40', startSec: 132.9, endSec: 134.2, text: '慢慢走向S市。' },
  { id: 'L41', startSec: 134.3, endSec: 136.0, text: '母親與秋鶯倚在後門，' },
  { id: 'L42', startSec: 136.1, endSec: 138.8, text: '望著他的身影，在楓樹旁漸漸變小。' },
  { id: 'L43', startSec: 138.9, endSec: 140.9, text: '夢想、貧窮與迷信之間，' },
  { id: 'L44', startSec: 141.0, endSec: 142.3, text: '黃家的人彼此牽掛，' },
  { id: 'L45', startSec: 142.4, endSec: 143.9, text: '也彼此傷害。' },
  { id: 'L46', startSec: 144.3, endSec: 147.8, text: '龍瑛宗，〈黃家〉。' },
];
