// Synthesized Web Audio API themed BGM composer + realistic station Foley SFX engine.
// Completely self-contained, browser-autoplay safe, and gracefully handles muting.

export type FilmMusicMood = 'jinguangfu' | 'jiang';

export type BgmSceneId =
  | 'page1'
  | 'page2'
  | 'page3'
  | 'page4'
  | 'page5'
  | 'page6'
  | 'page7'
  | 'page8'
  | 'station1'
  | 'station2'
  | 'station3'
  | 'station4'
  | 'station5'
  | 'station6';

export const BGM_TRACK_LABELS: Record<BgmSceneId, string> = {
  page1: '山城微雨・時光序曲',
  page2: '山城微雨・時光序曲',
  page3: '山城微雨・時光序曲',
  page4: '北埔山城俯瞰圖',
  page5: '六色版畫工坊',
  page6: '時光懷錶・旅途節奏',
  page7: '樟木藏珍・暖金尾韻',
  page8: '重逢北埔・圓滿終章',
  station1: '龍瑛宗文學館・Merry Christmas Mr. Lawrence',
  station2: '慈天宮・鐘鼓南管梵音',
  station3: '三十九號擂茶・淡雅品茶曲',
  station4: '鄒記菜包・北埔老舖懷舊曲',
  station5: '雙古蹟・茶金歲月洋樓圓舞曲',
  station6: '鄧南光影像館・坂本龍一 Energy Flow',
};

type BgmInstrument =
  | 'flute'
  | 'piano'
  | 'feltPiano'
  | 'sakamotoPiano'
  | 'guzheng'
  | 'teaGuzheng'
  | 'kalimba'
  | 'musicbox'
  | 'bell'
  | 'rhodes'
  | 'hakkaPluck'
  | 'oldShop'
  | 'templeEnsemble'
  | 'teaGoldSalon'
  | 'celloStrings';

interface BgmSceneSpec {
  stepMs: number;
  instrument: BgmInstrument;
  harmonyInstrument?: BgmInstrument;
  bassInstrument: 'pad' | 'pluck' | 'piano' | 'cello';
  filterCutoff: number;
  droneFreqs: number[];
  droneGain: number;
  melody: (number | null)[];
  harmony?: (number | null)[];
  bass: (number | null)[];
  ambient?: 'rain' | 'temple' | 'watch' | 'vinyl' | 'hearth' | 'breeze';
  percussion?: 'woodblock' | 'mokugyo' | 'templeCeremony' | 'watchTick' | 'softBrush';
}

const BGM_SCENES: Record<BgmSceneId, BgmSceneSpec> = {
  // 第1頁：封面・開啟檔案 —— 神秘微雨山城、古門待啟
  page1: {
    stepMs: 740,
    instrument: 'flute',
    bassInstrument: 'pad',
    filterCutoff: 1950,
    droneFreqs: [146.83, 220.0], // D3 + A3
    droneGain: 0.032,
    ambient: 'rain',
    melody: [
      440.0, null, 523.25, null, 587.33, 523.25, 440.0, null,
      392.0, null, 440.0, null, 329.63, null, 293.66, null,
    ],
    harmony: [
      null, null, null, 659.25, null, null, null, 587.33,
      null, null, null, 523.25, null, null, null, 440.0,
    ],
    bass: [
      146.83, null, null, null, 174.61, null, null, null,
      196.0, null, null, null, 146.83, null, 110.0, null,
    ],
  },

  // 第2頁：任務背景・龍瑛宗的時光探索 —— 昭和懷舊鋼琴與大提琴暖韻
  page2: {
    stepMs: 560,
    instrument: 'piano',
    bassInstrument: 'piano',
    filterCutoff: 2300,
    droneFreqs: [164.81, 246.94], // E3 + B3
    droneGain: 0.026,
    melody: [
      392.0, 440.0, 493.88, null, 587.33, 493.88, 440.0, null,
      329.63, 392.0, 440.0, 493.88, 440.0, 392.0, 329.63, null,
    ],
    harmony: [
      246.94, null, 293.66, null, 329.63, null, 293.66, null,
      246.94, null, 293.66, null, 246.94, null, 196.0, null,
    ],
    bass: [
      164.81, null, null, null, 130.81, null, null, null,
      196.0, null, null, null, 146.83, null, 164.81, null,
    ],
  },

  // 第3頁：探索方式・完整走讀與自由闖關 —— 輕快漫步老街撥弦
  page3: {
    stepMs: 410,
    instrument: 'guzheng',
    bassInstrument: 'pluck',
    filterCutoff: 2700,
    droneFreqs: [130.81, 196.0], // C3 + G3
    droneGain: 0.02,
    percussion: 'woodblock',
    melody: [
      523.25, 587.33, 659.25, null, 783.99, 659.25, 587.33, 523.25,
      440.0, 523.25, 587.33, null, 659.25, 587.33, 523.25, null,
    ],
    bass: [
      130.81, null, 196.0, null, 220.0, null, 196.0, null,
      174.61, null, 196.0, null, 130.81, null, 196.0, null,
    ],
  },

  // 第4頁：北埔探險地圖 —— 開闊客庄山城水墨俯瞰曲
  page4: {
    stepMs: 520,
    instrument: 'flute',
    bassInstrument: 'pluck',
    filterCutoff: 2400,
    droneFreqs: [174.61, 261.63], // F3 + C4
    droneGain: 0.024,
    ambient: 'breeze',
    melody: [
      523.25, null, 587.33, 698.46, 659.25, 587.33, 523.25, null,
      440.0, 523.25, 587.33, 440.0, 392.0, null, 349.23, null,
    ],
    harmony: [
      261.63, 349.23, null, 440.0, 261.63, 349.23, null, 392.0,
      220.0, 349.23, null, 392.0, 261.63, 349.23, null, 349.23,
    ],
    bass: [
      174.61, null, null, null, 130.81, null, null, null,
      146.83, null, null, null, 174.61, null, 130.81, null,
    ],
  },

  // 第5頁：集章規則・北埔文學通行證 —— 六色版畫工坊的溫潤木韻
  page5: {
    stepMs: 440,
    instrument: 'kalimba',
    bassInstrument: 'pluck',
    filterCutoff: 2550,
    droneFreqs: [155.56, 233.08], // Eb3 + Bb3
    droneGain: 0.02,
    percussion: 'softBrush',
    melody: [
      466.16, 523.25, 622.25, null, 698.46, 622.25, 523.25, null,
      392.0, 466.16, 523.25, 622.25, 523.25, 466.16, 392.0, null,
    ],
    bass: [
      155.56, null, 233.08, null, 130.81, null, 196.0, null,
      174.61, null, 233.08, null, 155.56, null, 233.08, null,
    ],
  },

  // 第6頁：時間路線・行前備忘 —— 懷錶輕滴答與從容旅途節奏
  page6: {
    stepMs: 480,
    instrument: 'piano',
    bassInstrument: 'piano',
    filterCutoff: 2350,
    droneFreqs: [220.0, 329.63], // A3 + E4
    droneGain: 0.018,
    ambient: 'watch',
    percussion: 'watchTick',
    melody: [
      440.0, 493.88, 554.37, null, 659.25, 554.37, 493.88, null,
      369.99, 440.0, 493.88, 554.37, 493.88, null, 440.0, null,
    ],
    bass: [
      110.0, null, 164.81, null, 146.83, null, 164.81, null,
      185.0, null, 164.81, null, 110.0, null, 164.81, null,
    ],
  },

  // 第7頁：終章典藏・限量文學禮盒 —— 樟木藏珍八音盒與暖金光韻
  page7: {
    stepMs: 530,
    instrument: 'musicbox',
    bassInstrument: 'pad',
    filterCutoff: 3200,
    droneFreqs: [146.83, 220.0, 293.66], // D3 + A3 + D4
    droneGain: 0.022,
    melody: [
      587.33, 739.99, 880.0, null, 1174.66, 880.0, 739.99, null,
      659.25, 739.99, 880.0, 987.77, 880.0, 739.99, 587.33, null,
    ],
    harmony: [
      293.66, null, 440.0, null, 369.99, null, 440.0, null,
      329.63, null, 440.0, null, 293.66, null, 440.0, null,
    ],
    bass: [
      146.83, null, null, null, 185.0, null, null, null,
      196.0, null, null, null, 146.83, null, 220.0, null,
    ],
  },

  // 第8頁：旅程完成・六色合璧成畫 —— 圓滿溫暖終章回響
  page8: {
    stepMs: 490,
    instrument: 'guzheng',
    bassInstrument: 'pad',
    filterCutoff: 2800,
    droneFreqs: [130.81, 196.0, 261.63], // C3 + G3 + C4
    droneGain: 0.026,
    melody: [
      523.25, 659.25, 783.99, null, 1046.5, 880.0, 783.99, null,
      659.25, 783.99, 880.0, 783.99, 659.25, 587.33, 523.25, null,
    ],
    harmony: [
      329.63, null, 392.0, null, 440.0, null, 392.0, null,
      349.23, null, 392.0, null, 329.63, null, 261.63, null,
    ],
    bass: [
      130.81, null, null, null, 174.61, null, null, null,
      196.0, null, null, null, 130.81, null, 196.0, null,
    ],
  },

  // 第一站：龍瑛宗文學館 —— 坂本龍一《Merry Christmas Mr. Lawrence》鋼琴晶韻與弦樂致敬編曲
  station1: {
    stepMs: 285,
    instrument: 'sakamotoPiano',
    harmonyInstrument: 'celloStrings',
    bassInstrument: 'piano',
    filterCutoff: 3100,
    droneFreqs: [146.83, 220.0], // D3 + A3
    droneGain: 0.018,
    melody: [
      // Bar 1 (Bb maj7): C5 - D5 - C5 - G4 - A4 (iconic pentatonic figure)
      523.25, 587.33, 523.25, 392.0, 440.0, null, 523.25, 440.0,
      // Bar 2 (C sus4 -> C): C5 - D5 - C5 - G4 - A4 - G4 - F4
      523.25, 587.33, 523.25, 392.0, 440.0, null, 392.0, 349.23,
      // Bar 3 (Dm7): F5 - G5 - F5 - C5 - D5 (soaring high phrase)
      698.46, 783.99, 698.46, 523.25, 587.33, null, 523.25, 440.0,
      // Bar 4 (Am7 -> Dm): C5 - D5 - C5 - G4 - A4 - G4 - D4
      523.25, 587.33, 523.25, 392.0, 440.0, null, 392.0, null,
    ],
    harmony: [
      349.23, null, null, null, 392.0, null, null, null,
      392.0, null, null, null, 329.63, null, null, null,
      440.0, null, null, null, 349.23, null, null, null,
      329.63, null, null, null, 293.66, null, null, null,
    ],
    bass: [
      116.54, null, 233.08, null, 174.61, null, 233.08, null, // Bb2
      130.81, null, 261.63, null, 196.0, null, 261.63, null,  // C3
      146.83, null, 293.66, null, 220.0, null, 293.66, null,  // D3
      110.0, null, 220.0, null, 164.81, null, 220.0, null,    // A2
    ],
  },

  // 第二站：慈天宮 —— 傳統台灣廟宇配樂（梵鐘、木魚、引磬與南管絲竹）
  station2: {
    stepMs: 560,
    instrument: 'templeEnsemble',
    harmonyInstrument: 'bell',
    bassInstrument: 'pad',
    filterCutoff: 2300,
    droneFreqs: [146.83, 220.0], // D3 + A3 solemn temple hall resonance
    droneGain: 0.032,
    ambient: 'temple',
    percussion: 'templeCeremony',
    melody: [
      // Traditional Taiwanese temple pentatonic ceremonial phrase (D - E - G - A - B - D)
      587.33, null, 493.88, 440.0, 392.0, null, 440.0, null,
      493.88, 587.33, 659.25, null, 587.33, 493.88, 440.0, null,
      392.0, null, 440.0, 493.88, 440.0, 392.0, 329.63, null,
      293.66, null, 392.0, 440.0, 293.66, null, null, null,
    ],
    harmony: [
      293.66, null, null, null, null, null, null, null,
      440.0, null, null, null, null, null, null, null,
      392.0, null, null, null, null, null, null, null,
      293.66, null, null, null, null, null, null, null,
    ],
    bass: [
      146.83, null, null, null, 196.0, null, null, null,
      220.0, null, null, null, 146.83, null, null, null,
      196.0, null, null, null, 164.81, null, null, null,
      146.83, null, null, null, 110.0, null, null, null,
    ],
  },

  // 第三站：三十九號北埔擂茶 —— 淡雅品茶曲（清靈古箏泛音與輕柔洞簫）
  station3: {
    stepMs: 640,
    instrument: 'teaGuzheng',
    harmonyInstrument: 'flute',
    bassInstrument: 'pluck',
    filterCutoff: 2250,
    droneFreqs: [196.0, 293.66], // G3 + D4 airy tea-room resonance
    droneGain: 0.015,
    ambient: 'breeze',
    melody: [
      // Delicate, unhurried, spacious tea-tasting pentatonic melody (G major)
      587.33, null, 659.25, null, 783.99, null, 659.25, 587.33,
      493.88, null, null, 587.33, 440.0, null, null, null,
      392.0, null, 493.88, null, 587.33, null, 493.88, 440.0,
      392.0, null, null, 440.0, 392.0, null, null, null,
    ],
    harmony: [
      null, null, null, 392.0, null, null, null, null,
      null, null, 329.63, null, null, null, 293.66, null,
      null, null, null, 293.66, null, null, null, null,
      null, null, 246.94, null, null, null, 196.0, null,
    ],
    bass: [
      196.0, null, null, null, null, null, 293.66, null,
      164.81, null, null, null, 220.0, null, null, null,
      196.0, null, null, null, null, null, 246.94, null,
      146.83, null, null, null, 196.0, null, null, null,
    ],
  },

  // 第四站：鄒記菜包 —— 台灣北埔老舖懷舊音樂（溫潤月琴撥弦與老街晨市暖調）
  station4: {
    stepMs: 420,
    instrument: 'oldShop',
    harmonyInstrument: 'flute',
    bassInstrument: 'pluck',
    filterCutoff: 2600,
    droneFreqs: [174.61, 261.63], // F3 + C4 warm old-town key
    droneGain: 0.018,
    ambient: 'hearth',
    percussion: 'woodblock',
    melody: [
      // Warm nostalgic Taiwanese Hakka old-street shop melody (F major pentatonic)
      523.25, 587.33, 698.46, null, 587.33, 523.25, 440.0, null,
      392.0, 440.0, 523.25, 587.33, 523.25, null, 440.0, null,
      698.46, null, 783.99, 698.46, 587.33, 523.25, 440.0, 523.25,
      392.0, 440.0, 523.25, 392.0, 349.23, null, null, null,
    ],
    harmony: [
      null, null, 349.23, null, null, null, 261.63, null,
      null, null, 293.66, null, null, null, 261.63, null,
      null, null, 440.0, null, null, null, 349.23, null,
      null, null, 261.63, null, null, null, 174.61, null,
    ],
    bass: [
      174.61, null, 261.63, null, 220.0, null, 261.63, null,
      196.0, null, 261.63, null, 174.61, null, 261.63, null,
      233.08, null, 261.63, null, 220.0, null, 174.61, null,
      196.0, null, 261.63, null, 174.61, null, 130.81, null,
    ],
  },

  // 第五站：姜阿新洋樓、金廣福公館 —— 《茶金》風格洋樓沙龍圓舞曲（3/4 拍大提琴與鋼琴，與微電影配樂完全不同）
  station5: {
    stepMs: 430,
    instrument: 'teaGoldSalon',
    harmonyInstrument: 'celloStrings',
    bassInstrument: 'cello',
    filterCutoff: 2550,
    droneFreqs: [196.0, 293.66], // G3 + D4 dignified Gm / Bb tea-salon warmth
    droneGain: 0.022,
    melody: [
      // 3/4 graceful Gold Leaf tea-salon waltz in G minor -> Bb major (24 steps = 8 bars of 3/4)
      392.0, null, 466.16, 587.33, null, 523.25,
      466.16, 440.0, 392.0, 440.0, null, null,
      466.16, null, 587.33, 698.46, null, 659.25,
      587.33, 523.25, 466.16, 440.0, null, null,
    ],
    harmony: [
      null, 293.66, 349.23, null, 293.66, 349.23,
      null, 261.63, 311.13, null, 293.66, 369.99,
      null, 293.66, 349.23, null, 329.63, 392.0,
      null, 293.66, 349.23, null, 293.66, 369.99,
    ],
    bass: [
      196.0, null, null, 174.61, null, null,
      155.56, null, null, 146.83, null, null,
      233.08, null, null, 196.0, null, null,
      155.56, null, null, 146.83, null, null,
    ],
  },

  // 第六站：鄧南光影像紀念館 —— 坂本龍一《Energy Flow》風格柔氈鋼琴獨奏
  station6: {
    stepMs: 460,
    instrument: 'feltPiano',
    harmonyInstrument: 'feltPiano',
    bassInstrument: 'piano',
    filterCutoff: 2150,
    droneFreqs: [155.56, 233.08], // Eb3 + Bb3 tender warm resonance
    droneGain: 0.016,
    ambient: 'vinyl',
    melody: [
      // Tender lyrical solo felt-piano inspired by Ryuichi Sakamoto's Energy Flow (Eb major / C minor)
      587.33, 622.25, 698.46, null, 622.25, 587.33, 466.16, null,
      523.25, 587.33, 622.25, null, 587.33, 523.25, 466.16, null,
      415.3, 466.16, 523.25, 622.25, 587.33, null, 466.16, null,
      415.3, 466.16, 523.25, 466.16, 392.0, null, 311.13, null,
    ],
    harmony: [
      null, 311.13, 392.0, 466.16, null, 311.13, 392.0, null,
      null, 261.63, 349.23, 415.3, null, 293.66, 349.23, null,
      null, 261.63, 311.13, 392.0, null, 293.66, 349.23, null,
      null, 261.63, 311.13, null, null, 233.08, 311.13, null,
    ],
    bass: [
      155.56, null, null, null, 146.83, null, null, null,
      130.81, null, null, null, 116.54, null, null, null,
      103.83, null, null, null, 116.54, null, null, null,
      103.83, null, 116.54, null, 155.56, null, null, null,
    ],
  },
};

class SoundEngine {
  private ctx: AudioContext | null = null;
  public enabled = true;

  // Scene BGM state
  private desiredSceneId: BgmSceneId | null = null;
  private activeSceneId: BgmSceneId | null = null;
  private bgmTimer: number | null = null;
  private bgmMasterGain: GainNode | null = null;
  private bgmFilter: BiquadFilterNode | null = null;
  private bgmDroneOscs: OscillatorNode[] = [];
  private bgmAmbientNodes: AudioNode[] = [];
  private bgmStep = 0;

  // Continuous literary film soundtrack state (Station 5 micro-film)
  private filmTimer: number | null = null;
  private filmMasterGain: GainNode | null = null;
  private filmFilter: BiquadFilterNode | null = null;
  private filmDroneOscs: OscillatorNode[] = [];
  private filmMood: FilmMusicMood = 'jinguangfu';
  private filmStep = 0;

  // Throttle timestamps for continuous drag Foley
  private lastSliderTickMs = 0;

  private getContext(): AudioContext | null {
    if (!this.enabled || typeof window === 'undefined') return null;
    try {
      if (!this.ctx) {
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext })
            .webkitAudioContext;
        if (AudioCtx) {
          this.ctx = new AudioCtx();
        }
      }
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      return this.ctx;
    } catch {
      return null;
    }
  }

  /** Called on first pointer/keyboard user interaction to satisfy browser autoplay rules. */
  public unlock() {
    if (!this.enabled) return;
    const ctx = this.getContext();
    if (!ctx) return;
    if (ctx.state === 'suspended') {
      ctx
        .resume()
        .then(() => {
          if (
            this.enabled &&
            this.desiredSceneId &&
            !this.bgmTimer &&
            !this.filmTimer &&
            !this.mediaSuspended
          ) {
            this.startSceneBgmInternal(this.desiredSceneId);
          }
        })
        .catch(() => {});
    } else if (
      this.desiredSceneId &&
      !this.bgmTimer &&
      !this.filmTimer &&
      !this.mediaSuspended
    ) {
      this.startSceneBgmInternal(this.desiredSceneId);
    }
  }

  private mediaSuspended = false;

  /** Cleanly mute or unmute all audio including looping BGM and Station 5 film soundtrack. */
  public setEnabled(next: boolean) {
    this.enabled = next;
    if (!next) {
      this.stopSceneBgmInternal();
      this.stopFilmMusic();
    } else if (this.desiredSceneId && !this.filmTimer && !this.mediaSuspended) {
      this.startSceneBgmInternal(this.desiredSceneId);
    }
  }

  /** Pause or resume ambient page BGM when an embedded narrated video takes over audio. */
  public suspendBgmForMedia(suspended: boolean) {
    if (this.mediaSuspended === suspended) {
      if (suspended && this.bgmTimer !== null) {
        this.stopSceneBgmInternal();
      }
      return;
    }
    this.mediaSuspended = suspended;
    if (suspended) {
      this.stopSceneBgmInternal();
    } else if (this.enabled && this.desiredSceneId && !this.filmTimer) {
      this.startSceneBgmInternal(this.desiredSceneId);
    }
  }

  /** Switch ambient themed BGM when changing pages or entering/exiting a station. */
  public setSceneBgm(sceneId: BgmSceneId) {
    this.desiredSceneId = sceneId;
    if (!this.enabled) return;
    if (this.filmTimer !== null || this.mediaSuspended) {
      // Micro-film music or embedded video is currently taking center stage.
      return;
    }
    if (this.activeSceneId === sceneId && this.bgmTimer !== null) {
      return;
    }
    this.startSceneBgmInternal(sceneId);
  }

  private stopSceneBgmInternal() {
    if (this.bgmTimer !== null) {
      window.clearInterval(this.bgmTimer);
      this.bgmTimer = null;
    }
    const masterGain = this.bgmMasterGain;
    const oscs = this.bgmDroneOscs;
    const ambients = this.bgmAmbientNodes;
    const ctx = this.ctx;

    this.bgmMasterGain = null;
    this.bgmFilter = null;
    this.bgmDroneOscs = [];
    this.bgmAmbientNodes = [];
    this.activeSceneId = null;

    if (ctx && masterGain) {
      const now = ctx.currentTime;
      try {
        masterGain.gain.cancelScheduledValues(now);
        masterGain.gain.setValueAtTime(Math.max(masterGain.gain.value, 0.0005), now);
        masterGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.16);
      } catch {
        // Ignore ramp errors
      }
      oscs.forEach((osc) => {
        try {
          osc.stop(now + 0.19);
        } catch {
          // Ignore
        }
      });
      ambients.forEach((node) => {
        try {
          if ('stop' in node && typeof (node as AudioScheduledSourceNode).stop === 'function') {
            (node as AudioScheduledSourceNode).stop(now + 0.46);
          }
        } catch {
          // Ignore
        }
      });
    } else {
      oscs.forEach((osc) => {
        try {
          osc.stop();
        } catch {
          // Ignore
        }
      });
      ambients.forEach((node) => {
        try {
          if ('stop' in node && typeof (node as AudioScheduledSourceNode).stop === 'function') {
            (node as AudioScheduledSourceNode).stop();
          }
        } catch {
          // Ignore
        }
      });
    }
  }

  private createAmbientLayer(
    ctx: AudioContext,
    dest: AudioNode,
    kind: NonNullable<BgmSceneSpec['ambient']>
  ): AudioNode[] {
    const nodes: AudioNode[] = [];
    const now = ctx.currentTime;

    if (kind === 'rain' || kind === 'breeze' || kind === 'hearth') {
      // Soft pink-noise loop for misty Beipu drizzle, mountain breeze, or hearth warmth
      const duration = 3.0;
      const sampleCount = Math.floor(ctx.sampleRate * duration);
      const buffer = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      let b0 = 0;
      let b1 = 0;
      let b2 = 0;
      for (let i = 0; i < sampleCount; i++) {
        const w = Math.random() * 2 - 1;
        b0 = 0.996 * b0 + w * 0.03;
        b1 = 0.985 * b1 + w * 0.035;
        b2 = 0.94 * b2 + w * 0.05;
        let sample = (b0 + b1 + b2) * 0.45;
        if (kind === 'hearth' && Math.random() < 0.00045) {
          sample += (Math.random() * 2 - 1) * 0.65; // tiny cozy wood ember pop
        }
        data[i] = sample;
      }
      const src = ctx.createBufferSource();
      src.buffer = buffer;
      src.loop = true;

      const filter = ctx.createBiquadFilter();
      if (kind === 'rain') {
        filter.type = 'bandpass';
        filter.frequency.setValueAtTime(1650, now);
        filter.Q.setValueAtTime(0.65, now);
      } else if (kind === 'breeze') {
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(620, now);
      } else {
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(980, now);
      }

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(
        kind === 'rain' ? 0.022 : kind === 'breeze' ? 0.018 : 0.016,
        now
      );

      src.connect(filter);
      filter.connect(gain);
      gain.connect(dest);
      src.start(now);
      nodes.push(src);
    } else if (kind === 'vinyl') {
      // Ultra-subtle darkroom analog record warmth
      const duration = 2.5;
      const sampleCount = Math.floor(ctx.sampleRate * duration);
      const buffer = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < sampleCount; i++) {
        const dust = Math.random() < 0.0006 ? (Math.random() * 2 - 1) * 0.45 : 0;
        data[i] = (Math.random() * 2 - 1) * 0.012 + dust;
      }
      const src = ctx.createBufferSource();
      src.buffer = buffer;
      src.loop = true;

      const hp = ctx.createBiquadFilter();
      hp.type = 'bandpass';
      hp.frequency.setValueAtTime(2400, now);
      hp.Q.setValueAtTime(0.9, now);

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.024, now);

      src.connect(hp);
      hp.connect(gain);
      gain.connect(dest);
      src.start(now);
      nodes.push(src);
    } else if (kind === 'temple') {
      // Gentle singing-bowl harmonic overtone shimmer
      const osc = ctx.createOscillator();
      const lfo = ctx.createOscillator();
      const lfoGain = ctx.createGain();
      const bowlGain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(392.0, now);
      lfo.type = 'sine';
      lfo.frequency.setValueAtTime(0.28, now);
      lfoGain.gain.setValueAtTime(0.006, now);
      bowlGain.gain.setValueAtTime(0.014, now);
      lfo.connect(lfoGain);
      lfoGain.connect(bowlGain.gain);
      osc.connect(bowlGain);
      bowlGain.connect(dest);
      osc.start(now);
      lfo.start(now);
      nodes.push(osc, lfo);
    }

    return nodes;
  }

  private scheduleBgmVoice(
    ctx: AudioContext,
    dest: AudioNode,
    instrument: BgmInstrument,
    freq: number,
    volume: number,
    duration: number,
    delaySec = 0
  ) {
    const start = ctx.currentTime + delaySec;

    if (instrument === 'flute') {
      // Airy bamboo flute (sine + gentle pitch breath attack + subtle 2nd harmonic)
      const osc = ctx.createOscillator();
      const harm = ctx.createOscillator();
      const gain = ctx.createGain();
      const harmGain = ctx.createGain();
      osc.type = 'sine';
      harm.type = 'triangle';
      osc.frequency.setValueAtTime(freq * 0.992, start);
      osc.frequency.linearRampToValueAtTime(freq, start + 0.08);
      harm.frequency.setValueAtTime(freq * 2, start);

      gain.gain.setValueAtTime(0.0004, start);
      gain.gain.linearRampToValueAtTime(volume, start + 0.14);
      gain.gain.exponentialRampToValueAtTime(0.0004, start + duration);

      harmGain.gain.setValueAtTime(0.0002, start);
      harmGain.gain.linearRampToValueAtTime(volume * 0.14, start + 0.12);
      harmGain.gain.exponentialRampToValueAtTime(0.0002, start + duration * 0.75);

      osc.connect(gain);
      harm.connect(harmGain);
      gain.connect(dest);
      harmGain.connect(dest);
      osc.start(start);
      harm.start(start);
      osc.stop(start + duration + 0.05);
      harm.stop(start + duration + 0.05);
      return;
    }

    if (instrument === 'sakamotoPiano') {
      // Crystalline DX7-bell + warm grand piano layered timbre (Merry Christmas Mr. Lawrence)
      const pianoOsc = ctx.createOscillator();
      const bellOsc = ctx.createOscillator();
      const shimmerOsc = ctx.createOscillator();
      const pGain = ctx.createGain();
      const bGain = ctx.createGain();
      const sGain = ctx.createGain();

      pianoOsc.type = 'triangle';
      bellOsc.type = 'sine';
      shimmerOsc.type = 'sine';
      pianoOsc.frequency.setValueAtTime(freq, start);
      bellOsc.frequency.setValueAtTime(freq * 2, start);
      shimmerOsc.frequency.setValueAtTime(freq * 3.003, start);

      pGain.gain.setValueAtTime(0.0005, start);
      pGain.gain.linearRampToValueAtTime(volume * 0.95, start + 0.012);
      pGain.gain.exponentialRampToValueAtTime(0.0004, start + duration * 1.1);

      bGain.gain.setValueAtTime(0.0003, start);
      bGain.gain.linearRampToValueAtTime(volume * 0.34, start + 0.008);
      bGain.gain.exponentialRampToValueAtTime(0.0003, start + duration * 0.52);

      sGain.gain.setValueAtTime(0.0002, start);
      sGain.gain.linearRampToValueAtTime(volume * 0.1, start + 0.006);
      sGain.gain.exponentialRampToValueAtTime(0.0002, start + duration * 0.24);

      pianoOsc.connect(pGain);
      bellOsc.connect(bGain);
      shimmerOsc.connect(sGain);
      pGain.connect(dest);
      bGain.connect(dest);
      sGain.connect(dest);

      pianoOsc.start(start);
      bellOsc.start(start);
      shimmerOsc.start(start);
      pianoOsc.stop(start + duration * 1.15);
      bellOsc.stop(start + duration * 0.56);
      shimmerOsc.stop(start + duration * 0.28);
      return;
    }

    if (instrument === 'feltPiano') {
      // Intimate soft-hammer felt piano (Sakamoto Energy Flow)
      const osc = ctx.createOscillator();
      const warm = ctx.createOscillator();
      const gain = ctx.createGain();
      const warmGain = ctx.createGain();
      osc.type = 'sine';
      warm.type = 'triangle';
      osc.frequency.setValueAtTime(freq, start);
      warm.frequency.setValueAtTime(freq * 2, start);

      gain.gain.setValueAtTime(0.0004, start);
      gain.gain.linearRampToValueAtTime(volume * 1.05, start + 0.032);
      gain.gain.exponentialRampToValueAtTime(0.0004, start + duration * 1.35);

      warmGain.gain.setValueAtTime(0.0002, start);
      warmGain.gain.linearRampToValueAtTime(volume * 0.15, start + 0.025);
      warmGain.gain.exponentialRampToValueAtTime(0.0002, start + duration * 0.45);

      osc.connect(gain);
      warm.connect(warmGain);
      gain.connect(dest);
      warmGain.connect(dest);
      osc.start(start);
      warm.start(start);
      osc.stop(start + duration * 1.4);
      warm.stop(start + duration * 0.5);
      return;
    }

    if (instrument === 'celloStrings' || instrument === 'teaGoldSalon') {
      // Warm expressive bowed cello/violin or romantic tea-salon grand piano + strings
      if (instrument === 'teaGoldSalon') {
        // Grand piano voicing paired with subtle bowed warmth
        const osc = ctx.createOscillator();
        const over = ctx.createOscillator();
        const gain = ctx.createGain();
        const overGain = ctx.createGain();
        osc.type = 'triangle';
        over.type = 'sine';
        osc.frequency.setValueAtTime(freq, start);
        over.frequency.setValueAtTime(freq * 2, start);
        gain.gain.setValueAtTime(0.0005, start);
        gain.gain.linearRampToValueAtTime(volume * 0.95, start + 0.024);
        gain.gain.exponentialRampToValueAtTime(0.0004, start + duration * 1.15);
        overGain.gain.setValueAtTime(0.0003, start);
        overGain.gain.linearRampToValueAtTime(volume * 0.22, start + 0.02);
        overGain.gain.exponentialRampToValueAtTime(0.0003, start + duration * 0.45);
        osc.connect(gain);
        over.connect(overGain);
        gain.connect(dest);
        overGain.connect(dest);
        osc.start(start);
        over.start(start);
        osc.stop(start + duration * 1.2);
        over.stop(start + duration * 0.5);
        return;
      }

      // Bowed chamber string with gentle vibrato
      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const lfo = ctx.createOscillator();
      const lfoGain = ctx.createGain();
      const strFilter = ctx.createBiquadFilter();
      const gain = ctx.createGain();

      osc1.type = 'sawtooth';
      osc2.type = 'triangle';
      osc1.frequency.setValueAtTime(freq, start);
      osc2.frequency.setValueAtTime(freq * 1.003, start);

      lfo.type = 'sine';
      lfo.frequency.setValueAtTime(4.8, start);
      lfoGain.gain.setValueAtTime(freq * 0.005, start);
      lfo.connect(lfoGain);
      lfoGain.connect(osc1.frequency);

      strFilter.type = 'lowpass';
      strFilter.frequency.setValueAtTime(Math.min(1850, freq * 3.2), start);

      gain.gain.setValueAtTime(0.0004, start);
      gain.gain.linearRampToValueAtTime(volume * 0.58, start + 0.22);
      gain.gain.exponentialRampToValueAtTime(0.0004, start + duration * 1.15);

      osc1.connect(strFilter);
      osc2.connect(strFilter);
      strFilter.connect(gain);
      gain.connect(dest);

      osc1.start(start);
      osc2.start(start);
      lfo.start(start);
      osc1.stop(start + duration * 1.2);
      osc2.stop(start + duration * 1.2);
      lfo.stop(start + duration * 1.2);
      return;
    }

    if (instrument === 'templeEnsemble') {
      // Traditional Taiwanese Nanguan / temple bowed erhu + gentle bamboo pipe timbre
      const erhu = ctx.createOscillator();
      const pipe = ctx.createOscillator();
      const vib = ctx.createOscillator();
      const vibGain = ctx.createGain();
      const bp = ctx.createBiquadFilter();
      const gain = ctx.createGain();

      erhu.type = 'sawtooth';
      pipe.type = 'sine';
      erhu.frequency.setValueAtTime(freq * 0.985, start);
      erhu.frequency.exponentialRampToValueAtTime(freq, start + 0.09);
      pipe.frequency.setValueAtTime(freq, start);

      vib.type = 'sine';
      vib.frequency.setValueAtTime(5.2, start + 0.14);
      vibGain.gain.setValueAtTime(freq * 0.006, start + 0.14);
      vib.connect(vibGain);
      vibGain.connect(erhu.frequency);

      bp.type = 'lowpass';
      bp.frequency.setValueAtTime(Math.min(1650, freq * 2.8), start);

      gain.gain.setValueAtTime(0.0004, start);
      gain.gain.linearRampToValueAtTime(volume * 0.65, start + 0.15);
      gain.gain.exponentialRampToValueAtTime(0.0004, start + duration * 1.05);

      erhu.connect(bp);
      pipe.connect(bp);
      bp.connect(gain);
      gain.connect(dest);

      erhu.start(start);
      pipe.start(start);
      vib.start(start);
      erhu.stop(start + duration * 1.1);
      pipe.stop(start + duration * 1.1);
      vib.stop(start + duration * 1.1);
      return;
    }

    if (instrument === 'teaGuzheng') {
      // Ultra-delicate, airy silk-string guzheng for serene tea tasting (淡雅品茶)
      const osc = ctx.createOscillator();
      const harm = ctx.createOscillator();
      const gain = ctx.createGain();
      const harmGain = ctx.createGain();
      osc.type = 'sine';
      harm.type = 'triangle';
      osc.frequency.setValueAtTime(freq, start);
      harm.frequency.setValueAtTime(freq * 2, start);

      gain.gain.setValueAtTime(0.0004, start);
      gain.gain.linearRampToValueAtTime(volume * 0.8, start + 0.024);
      gain.gain.exponentialRampToValueAtTime(0.0004, start + duration * 1.25);

      harmGain.gain.setValueAtTime(0.0002, start);
      harmGain.gain.linearRampToValueAtTime(volume * 0.18, start + 0.018);
      harmGain.gain.exponentialRampToValueAtTime(0.0002, start + duration * 0.45);

      osc.connect(gain);
      harm.connect(harmGain);
      gain.connect(dest);
      harmGain.connect(dest);
      osc.start(start);
      harm.start(start);
      osc.stop(start + duration * 1.3);
      harm.stop(start + duration * 0.5);
      return;
    }

    if (instrument === 'oldShop') {
      // Nostalgic Taiwanese Hakka old-shop Yueqin (月琴) + warm reed-organ undertone
      const yueqin = ctx.createOscillator();
      const reed = ctx.createOscillator();
      const yGain = ctx.createGain();
      const rGain = ctx.createGain();

      yueqin.type = 'triangle';
      reed.type = 'sine';
      yueqin.frequency.setValueAtTime(freq, start);
      reed.frequency.setValueAtTime(freq * 0.5, start);

      yGain.gain.setValueAtTime(0.0005, start);
      yGain.gain.linearRampToValueAtTime(volume * 0.9, start + 0.012);
      yGain.gain.exponentialRampToValueAtTime(0.0004, start + duration * 0.72);

      rGain.gain.setValueAtTime(0.0003, start);
      rGain.gain.linearRampToValueAtTime(volume * 0.25, start + 0.08);
      rGain.gain.exponentialRampToValueAtTime(0.0003, start + duration * 0.95);

      yueqin.connect(yGain);
      reed.connect(rGain);
      yGain.connect(dest);
      rGain.connect(dest);
      yueqin.start(start);
      reed.start(start);
      yueqin.stop(start + duration * 0.78);
      reed.stop(start + duration);
      return;
    }

    if (instrument === 'piano' || instrument === 'rhodes') {
      // Warm upright piano / darkroom Rhodes electric piano
      const osc = ctx.createOscillator();
      const tine = ctx.createOscillator();
      const gain = ctx.createGain();
      const tineGain = ctx.createGain();
      osc.type = instrument === 'rhodes' ? 'sine' : 'triangle';
      tine.type = 'sine';
      osc.frequency.setValueAtTime(freq, start);
      tine.frequency.setValueAtTime(
        instrument === 'rhodes' ? freq * 3 : freq * 2,
        start
      );

      gain.gain.setValueAtTime(0.0005, start);
      gain.gain.linearRampToValueAtTime(volume, start + 0.018);
      gain.gain.exponentialRampToValueAtTime(0.0004, start + duration);

      tineGain.gain.setValueAtTime(0.0003, start);
      tineGain.gain.linearRampToValueAtTime(
        volume * (instrument === 'rhodes' ? 0.16 : 0.24),
        start + 0.01
      );
      tineGain.gain.exponentialRampToValueAtTime(0.0003, start + duration * 0.32);

      osc.connect(gain);
      tine.connect(tineGain);
      gain.connect(dest);
      tineGain.connect(dest);
      osc.start(start);
      tine.start(start);
      osc.stop(start + duration + 0.05);
      tine.stop(start + duration * 0.4);
      return;
    }

    if (instrument === 'musicbox' || instrument === 'bell') {
      // Delicate shimmering celesta / temple bell chime
      const ratios = instrument === 'bell' ? [1, 2.01, 2.76] : [1, 2, 3.01];
      ratios.forEach((ratio, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq * ratio, start);
        const partialVol = volume * (idx === 0 ? 1 : idx === 1 ? 0.28 : 0.09);
        const partialDur = duration * (idx === 0 ? 1 : idx === 1 ? 0.6 : 0.32);
        gain.gain.setValueAtTime(0.0003, start);
        gain.gain.linearRampToValueAtTime(partialVol, start + 0.01);
        gain.gain.exponentialRampToValueAtTime(0.0003, start + partialDur);
        osc.connect(gain);
        gain.connect(dest);
        osc.start(start);
        osc.stop(start + partialDur + 0.04);
      });
      return;
    }

    if (instrument === 'kalimba' || instrument === 'hakkaPluck') {
      // Crisp wooden kalimba or lively Hakka folk pluck
      const osc = ctx.createOscillator();
      const body = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = instrument === 'kalimba' ? 'sine' : 'triangle';
      body.type = 'sine';
      osc.frequency.setValueAtTime(freq, start);
      body.frequency.setValueAtTime(freq * 2, start);

      gain.gain.setValueAtTime(0.0005, start);
      gain.gain.linearRampToValueAtTime(volume, start + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0004, start + duration * 0.72);

      const bodyGain = ctx.createGain();
      bodyGain.gain.setValueAtTime(0.0003, start);
      bodyGain.gain.linearRampToValueAtTime(volume * 0.3, start + 0.008);
      bodyGain.gain.exponentialRampToValueAtTime(0.0003, start + 0.14);

      osc.connect(gain);
      body.connect(bodyGain);
      gain.connect(dest);
      bodyGain.connect(dest);
      osc.start(start);
      body.start(start);
      osc.stop(start + duration * 0.78);
      body.stop(start + 0.18);
      return;
    }

    // Default: guzheng warm plucked string
    this.scheduleFilmPluck(ctx, dest, freq, volume, duration, delaySec);
  }

  private scheduleBgmPercussion(
    ctx: AudioContext,
    dest: AudioNode,
    kind: NonNullable<BgmSceneSpec['percussion']>,
    stepIdx: number
  ) {
    const now = ctx.currentTime;
    if (kind === 'woodblock') {
      if (stepIdx % 2 !== 0) return;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      const pitch = stepIdx % 4 === 0 ? 780 : 960;
      osc.frequency.setValueAtTime(pitch, now);
      osc.frequency.exponentialRampToValueAtTime(pitch * 0.65, now + 0.035);
      gain.gain.setValueAtTime(0.022, now);
      gain.gain.exponentialRampToValueAtTime(0.0004, now + 0.045);
      osc.connect(gain);
      gain.connect(dest);
      osc.start(now);
      osc.stop(now + 0.05);
    } else if (kind === 'mokugyo') {
      // Quiet temple wooden fish pulse on sparse beats
      if (stepIdx % 4 !== 0) return;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(460, now);
      osc.frequency.exponentialRampToValueAtTime(320, now + 0.07);
      gain.gain.setValueAtTime(0.036, now);
      gain.gain.exponentialRampToValueAtTime(0.0004, now + 0.09);
      osc.connect(gain);
      gain.connect(dest);
      osc.start(now);
      osc.stop(now + 0.1);
    } else if (kind === 'templeCeremony') {
      // Authentic Taiwanese temple percussion:
      // 1) Deep bronze temple bell (梵鐘) every 16 steps
      if (stepIdx % 16 === 0) {
        [146.83, 293.66, 405.0, 588.0].forEach((f, idx) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(f, now);
          const v = idx === 0 ? 0.075 : idx === 1 ? 0.036 : idx === 2 ? 0.016 : 0.009;
          const d = idx === 0 ? 3.4 : idx === 1 ? 2.4 : 1.3;
          gain.gain.setValueAtTime(0.0005, now);
          gain.gain.linearRampToValueAtTime(v, now + 0.015);
          gain.gain.exponentialRampToValueAtTime(0.0003, now + d);
          osc.connect(gain);
          gain.connect(dest);
          osc.start(now);
          osc.stop(now + d + 0.08);
        });
      }
      // 2) Rhythmic carved wooden fish (木魚) on every 2nd beat
      if (stepIdx % 2 === 0) {
        const moku = ctx.createOscillator();
        const mGain = ctx.createGain();
        moku.type = 'triangle';
        const basePitch = stepIdx % 4 === 0 ? 445 : 490;
        moku.frequency.setValueAtTime(basePitch, now);
        moku.frequency.exponentialRampToValueAtTime(basePitch * 0.68, now + 0.065);
        mGain.gain.setValueAtTime(stepIdx % 4 === 0 ? 0.042 : 0.026, now);
        mGain.gain.exponentialRampToValueAtTime(0.0004, now + 0.085);
        moku.connect(mGain);
        mGain.connect(dest);
        moku.start(now);
        moku.stop(now + 0.095);
      }
      // 3) Crisp small bronze hand-chime (引磬) on step 8 & 24
      if (stepIdx % 16 === 8) {
        [1760, 3535].forEach((f, idx) => {
          const chime = ctx.createOscillator();
          const cGain = ctx.createGain();
          chime.type = 'sine';
          chime.frequency.setValueAtTime(f, now);
          cGain.gain.setValueAtTime(idx === 0 ? 0.028 : 0.009, now);
          cGain.gain.exponentialRampToValueAtTime(0.0003, now + (idx === 0 ? 1.5 : 0.7));
          chime.connect(cGain);
          cGain.connect(dest);
          chime.start(now);
          chime.stop(now + 1.55);
        });
      }
    } else if (kind === 'watchTick') {
      // Soft pocket-watch tick-tock every beat
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'square';
      const freq = stepIdx % 2 === 0 ? 2900 : 2350;
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(0.008, now);
      gain.gain.exponentialRampToValueAtTime(0.0002, now + 0.015);
      osc.connect(gain);
      gain.connect(dest);
      osc.start(now);
      osc.stop(now + 0.02);
    } else if (kind === 'softBrush') {
      if (stepIdx % 2 !== 1) return;
      const len = Math.floor(ctx.sampleRate * 0.045);
      const buf = ctx.createBuffer(1, len, ctx.sampleRate);
      const d = buf.getChannelData(0);
      for (let i = 0; i < len; i++) {
        d[i] = (Math.random() * 2 - 1) * Math.exp(-i / (len * 0.35));
      }
      const src = ctx.createBufferSource();
      src.buffer = buf;
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(2400, now);
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.016, now);
      gain.gain.exponentialRampToValueAtTime(0.0003, now + 0.045);
      src.connect(bp);
      bp.connect(gain);
      gain.connect(dest);
      src.start(now);
    }
  }

  private playSceneBgmBeat(sceneId: BgmSceneId) {
    if (!this.enabled || !this.ctx || !this.bgmFilter || this.ctx.state !== 'running') {
      return;
    }
    const spec = BGM_SCENES[sceneId];
    const ctx = this.ctx;
    const dest = this.bgmFilter;
    const idx = this.bgmStep % spec.melody.length;

    const melNote = spec.melody[idx];
    const harmNote = spec.harmony?.[idx] ?? null;
    const bassNote = spec.bass[idx];

    if (melNote) {
      this.scheduleBgmVoice(ctx, dest, spec.instrument, melNote, 0.088, 1.55, 0);
      // Soft ambient hall echo tail
      this.scheduleBgmVoice(ctx, dest, spec.instrument, melNote, 0.022, 1.0, 0.24);
    }
    if (harmNote) {
      const harmInst = spec.harmonyInstrument || spec.instrument;
      this.scheduleBgmVoice(ctx, dest, harmInst, harmNote, 0.045, 1.35, 0.03);
    }
    if (bassNote) {
      const bassInst: BgmInstrument =
        spec.bassInstrument === 'piano'
          ? 'piano'
          : spec.bassInstrument === 'pluck'
            ? 'guzheng'
            : spec.bassInstrument === 'cello'
              ? 'celloStrings'
              : 'flute';
      this.scheduleBgmVoice(ctx, dest, bassInst, bassNote, 0.068, 2.1, 0);
    }
    if (spec.percussion) {
      this.scheduleBgmPercussion(ctx, dest, spec.percussion, idx);
    }

    this.bgmStep += 1;
  }

  private startSceneBgmInternal(sceneId: BgmSceneId) {
    this.stopSceneBgmInternal();
    const ctx = this.getContext();
    if (!ctx) return;

    // Wait until unlocked via user gesture if AudioContext is still suspended
    if (ctx.state === 'suspended') {
      return;
    }

    const spec = BGM_SCENES[sceneId];
    const now = ctx.currentTime;

    const masterGain = ctx.createGain();
    masterGain.gain.setValueAtTime(0.0004, now);
    masterGain.gain.linearRampToValueAtTime(0.58, now + 0.85);

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(spec.filterCutoff, now);
    filter.Q.setValueAtTime(0.65, now);

    filter.connect(masterGain);
    masterGain.connect(ctx.destination);

    this.bgmMasterGain = masterGain;
    this.bgmFilter = filter;
    this.activeSceneId = sceneId;
    this.bgmStep = 0;

    // Sustained atmospheric pad tones
    this.bgmDroneOscs = spec.droneFreqs.map((f, i) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = i === 0 ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(f, now);
      g.gain.setValueAtTime(0.0003, now);
      g.gain.linearRampToValueAtTime(
        i === 0 ? spec.droneGain : spec.droneGain * 0.45,
        now + 1.2
      );
      osc.connect(g);
      g.connect(filter);
      osc.start(now);
      return osc;
    });

    // Optional environmental texture (drizzle, breeze, vinyl, hearth, temple bowl)
    if (spec.ambient) {
      this.bgmAmbientNodes = this.createAmbientLayer(ctx, masterGain, spec.ambient);
    }

    this.playSceneBgmBeat(sceneId);
    this.bgmTimer = window.setInterval(() => {
      this.playSceneBgmBeat(sceneId);
    }, spec.stepMs);
  }

  // =========================================================================
  // General & Shared Tactile UI Foley
  // =========================================================================

  public playPageTurn() {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const bufferSize = Math.floor(ctx.sampleRate * 0.12);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] =
        (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.35)) * 0.25;
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1400, now);
    filter.Q.setValueAtTime(1.2, now);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.18, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    noise.start(now);
  }

  public playDoorOpen() {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const freqs = [261.63, 329.63, 392.0, 523.25];
    freqs.forEach((f, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(f, now + idx * 0.08);
      gain.gain.setValueAtTime(0.001, now + idx * 0.08);
      gain.gain.linearRampToValueAtTime(0.09, now + idx * 0.08 + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.08 + 0.65);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + idx * 0.08);
      osc.stop(now + idx * 0.08 + 0.7);
    });
  }

  public playStampThud() {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    // Deep wooden woodblock stamp press + subtle ink pad squish
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(165, now);
    osc.frequency.exponentialRampToValueAtTime(46, now + 0.14);
    gain.gain.setValueAtTime(0.32, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.18);

    // Light wooden handle tap transient
    const len = Math.floor(ctx.sampleRate * 0.04);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (len * 0.25));
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(680, now);
    const nGain = ctx.createGain();
    nGain.gain.setValueAtTime(0.14, now);
    nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.04);
    src.connect(lp);
    lp.connect(nGain);
    nGain.connect(ctx.destination);
    src.start(now);
  }

  public playUnlockChime() {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    // Traditional Chinese pentatonic scale (C D E G A C)
    const notes = [261.63, 293.66, 329.63, 392.0, 440.0, 523.25];
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + i * 0.085);
      gain.gain.setValueAtTime(0.001, now + i * 0.085);
      gain.gain.linearRampToValueAtTime(0.11, now + i * 0.085 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0008, now + i * 0.085 + 0.75);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + i * 0.085);
      osc.stop(now + i * 0.085 + 0.8);
    });
  }

  // =========================================================================
  // Station 1: 龍瑛宗文學館 — Fountain Pen & Literary Bookmark Card Foley
  // =========================================================================

  /** Realistic fountain-pen nib scratching across manuscript paper. */
  public playFountainPenWrite() {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    // Two quick calligraphic pen strokes
    [0, 0.085].forEach((offset, idx) => {
      const dur = idx === 0 ? 0.075 : 0.11;
      const len = Math.floor(ctx.sampleRate * dur);
      const buf = ctx.createBuffer(1, len, ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i++) {
        const env = Math.sin((i / len) * Math.PI);
        data[i] = (Math.random() * 2 - 1) * env * 0.4;
      }
      const src = ctx.createBufferSource();
      src.buffer = buf;

      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(idx === 0 ? 3100 : 2600, now + offset);
      bp.frequency.exponentialRampToValueAtTime(
        idx === 0 ? 3900 : 1900,
        now + offset + dur
      );
      bp.Q.setValueAtTime(3.2, now + offset);

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.16, now + offset);
      gain.gain.exponentialRampToValueAtTime(0.001, now + offset + dur);

      src.connect(bp);
      bp.connect(gain);
      gain.connect(ctx.destination);
      src.start(now + offset);
    });
  }

  /** Heavy cardstock literary bookmark / postcard flip swoosh. */
  public playCardFlip() {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const dur = 0.16;
    const len = Math.floor(ctx.sampleRate * dur);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      const t = i / len;
      data[i] = (Math.random() * 2 - 1) * Math.sin(t * Math.PI) * 0.35;
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(900, now);
    filter.frequency.exponentialRampToValueAtTime(2400, now + 0.08);
    filter.frequency.exponentialRampToValueAtTime(1050, now + dur);
    filter.Q.setValueAtTime(1.5, now);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.22, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + dur);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    src.start(now);
  }

  // =========================================================================
  // Station 2: 慈天宮 — Temple Wooden Fish, Bamboo Fortune Sticks & Bronze Bell
  // =========================================================================

  /** Resonant hollow temple wooden-fish (木魚) tap when selecting a prayer topic. */
  public playIncenseWoodblock() {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    [510, 765].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = i === 0 ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(freq, now);
      osc.frequency.exponentialRampToValueAtTime(freq * 0.86, now + 0.09);
      gain.gain.setValueAtTime(i === 0 ? 0.16 : 0.06, now);
      gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.11);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.13);
    });
  }

  /**
   * Authentic Taiwanese temple fortune-drawing cylinder acoustics (廟裡抽籤筒聲音):
   * - 3 organic shake cycles ("沙啦啦—咔噠咔噠—沙啦啦") per call
   * - Dense dry bamboo-stick-on-bamboo-stick resonant impulse clatter (pure filtered wood modes, zero synth tones)
   * - Continuous bundle shuffling/sliding rustle as 60+ bamboo sticks rise & drop inside the tube
   * - Hollow thick-walled wooden cylinder cavity knocks & base thuds
   */
  public playBambooRattle() {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    // Helper: realistic dry-bamboo or hollow-wood impulse transient (zero sine-sweep "beep")
    const triggerWoodImpulse = (
      startTime: number,
      primaryFreq: number,
      secondaryFreq: number,
      qVal: number,
      decayMs: number,
      vol: number
    ) => {
      const durSec = Math.max(0.018, (decayMs / 1000) * 3.2);
      const len = Math.floor(ctx.sampleRate * durSec);
      const buf = ctx.createBuffer(1, len, ctx.sampleRate);
      const data = buf.getChannelData(0);
      const tau = (decayMs / 1000) * ctx.sampleRate;
      for (let k = 0; k < len; k++) {
        // Sharp attack (first 12 samples) + natural wood damping decay
        const attack = k < 12 ? k / 12 : 1;
        data[k] = (Math.random() * 2 - 1) * attack * Math.exp(-k / tau);
      }

      const src = ctx.createBufferSource();
      src.buffer = buf;

      // Primary wood/bamboo resonant mode
      const bp1 = ctx.createBiquadFilter();
      bp1.type = 'bandpass';
      bp1.frequency.setValueAtTime(primaryFreq, startTime);
      bp1.Q.setValueAtTime(qVal, startTime);

      // Secondary upper wood overtone mode
      const bp2 = ctx.createBiquadFilter();
      bp2.type = 'bandpass';
      bp2.frequency.setValueAtTime(secondaryFreq, startTime);
      bp2.Q.setValueAtTime(qVal * 0.85, startTime);

      const g1 = ctx.createGain();
      g1.gain.setValueAtTime(vol, startTime);
      g1.gain.exponentialRampToValueAtTime(0.0005, startTime + durSec);

      const g2 = ctx.createGain();
      g2.gain.setValueAtTime(vol * 0.52, startTime);
      g2.gain.exponentialRampToValueAtTime(0.0005, startTime + durSec * 0.72);

      src.connect(bp1);
      src.connect(bp2);
      bp1.connect(g1);
      bp2.connect(g2);
      g1.connect(ctx.destination);
      g2.connect(ctx.destination);
      src.start(startTime);
    };

    // 3 natural temple shake strokes within ~0.68s (shake-up rustle -> heavy down-drop clatter)
    const strokes = [
      { start: 0.0, intensity: 0.92 },
      { start: 0.22, intensity: 1.05 },
      { start: 0.45, intensity: 0.86 },
    ];

    strokes.forEach((stroke) => {
      const t0 = now + stroke.start;

      // Layer A: Dry bamboo-bundle sliding rustle ("沙啦啦" as dozens of flat sticks rub past each other)
      const rustleDur = 0.19;
      const rLen = Math.floor(ctx.sampleRate * rustleDur);
      const rBuf = ctx.createBuffer(1, rLen, ctx.sampleRate);
      const rData = rBuf.getChannelData(0);
      for (let i = 0; i < rLen; i++) {
        const p = i / rLen;
        // Swells up as sticks lift, peaks as they settle back down
        const env = Math.sin(p * Math.PI) * (0.55 + 0.45 * Math.sin(p * Math.PI * 3));
        const grit = Math.random() < 0.06 ? (Math.random() * 2 - 1) * 1.9 : 0;
        rData[i] = ((Math.random() * 2 - 1) * 0.55 + grit) * env;
      }
      const rSrc = ctx.createBufferSource();
      rSrc.buffer = rBuf;
      const rBp = ctx.createBiquadFilter();
      rBp.type = 'bandpass';
      rBp.frequency.setValueAtTime(2450 + Math.random() * 450, t0);
      rBp.Q.setValueAtTime(1.5, t0);
      const rGain = ctx.createGain();
      rGain.gain.setValueAtTime(0.16 * stroke.intensity, t0);
      rSrc.connect(rBp);
      rBp.connect(rGain);
      rGain.connect(ctx.destination);
      rSrc.start(t0);

      // Layer B: Dense dry bamboo-on-bamboo stick clacks (11–13 sticks colliding during each shake)
      const stickCount = 12;
      for (let i = 0; i < stickCount; i++) {
        // Cluster slightly denser around the downward settle (0.07s–0.16s)
        const offset =
          i < 4
            ? 0.012 + i * 0.015 + Math.random() * 0.012
            : 0.065 + (i - 4) * 0.013 + Math.random() * 0.016;
        const f1 = 1550 + Math.random() * 1450; // Crisp dry flat bamboo resonance
        const f2 = f1 * (1.85 + Math.random() * 0.55);
        const vol = (0.14 + Math.random() * 0.14) * stroke.intensity;
        triggerWoodImpulse(t0 + offset, f1, f2, 7.5 + Math.random() * 3.5, 4.2 + Math.random() * 3.0, vol);
      }

      // Layer C: Hollow carved wooden fortune cylinder wall & bottom cavity knock ("叩・噠")
      // 1) Upward tilt rim knock
      triggerWoodImpulse(
        t0 + 0.025,
        390 + Math.random() * 55,
        920 + Math.random() * 130,
        4.2,
        14,
        0.22 * stroke.intensity
      );
      // 2) Heavy bundle settling into the thick hollow wooden bottom of the 籤筒
      triggerWoodImpulse(
        t0 + 0.095 + Math.random() * 0.018,
        255 + Math.random() * 35,
        660 + Math.random() * 95,
        3.4,
        22,
        0.34 * stroke.intensity
      );
      // 3) Secondary side-wall clatter recoil
      triggerWoodImpulse(
        t0 + 0.145 + Math.random() * 0.015,
        440 + Math.random() * 75,
        1080 + Math.random() * 160,
        4.8,
        11,
        0.2 * stroke.intensity
      );
    });
  }

  /**
   * Single winning bamboo fortune stick sliding out of the temple cylinder
   * and settling with 3 realistic dry bamboo taps on the shrine table.
   */
  public playFortuneStickDrop() {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    // 1. Dry bamboo stick sliding out against neighboring sticks (輕盈抽出的竹片摩擦聲)
    const slideDur = 0.22;
    const slideLen = Math.floor(ctx.sampleRate * slideDur);
    const slideBuf = ctx.createBuffer(1, slideLen, ctx.sampleRate);
    const slideData = slideBuf.getChannelData(0);
    for (let i = 0; i < slideLen; i++) {
      const p = i / slideLen;
      slideData[i] = (Math.random() * 2 - 1) * Math.sin(p * Math.PI) * 0.42;
    }
    const slideSrc = ctx.createBufferSource();
    slideSrc.buffer = slideBuf;
    const slideBp = ctx.createBiquadFilter();
    slideBp.type = 'bandpass';
    slideBp.frequency.setValueAtTime(1950, now);
    slideBp.frequency.exponentialRampToValueAtTime(3250, now + slideDur);
    slideBp.Q.setValueAtTime(2.6, now);
    const slideGain = ctx.createGain();
    slideGain.gain.setValueAtTime(0.14, now);
    slideGain.gain.exponentialRampToValueAtTime(0.0008, now + slideDur);
    slideSrc.connect(slideBp);
    slideBp.connect(slideGain);
    slideGain.connect(ctx.destination);
    slideSrc.start(now);

    // 2. Three crisp dry bamboo stick bounces landing on the wooden shrine table
    const taps = [
      { t: 0.16, vol: 0.28, f1: 1680, f2: 3320 },
      { t: 0.25, vol: 0.17, f1: 1820, f2: 3560 },
      { t: 0.32, vol: 0.09, f1: 1940, f2: 3740 },
    ];
    taps.forEach(({ t, vol, f1, f2 }) => {
      const start = now + t;
      const len = Math.floor(ctx.sampleRate * 0.032);
      const buf = ctx.createBuffer(1, len, ctx.sampleRate);
      const d = buf.getChannelData(0);
      const tau = 0.0055 * ctx.sampleRate;
      for (let i = 0; i < len; i++) {
        d[i] = (Math.random() * 2 - 1) * Math.exp(-i / tau);
      }
      const src = ctx.createBufferSource();
      src.buffer = buf;

      const bp1 = ctx.createBiquadFilter();
      bp1.type = 'bandpass';
      bp1.frequency.setValueAtTime(f1, start);
      bp1.Q.setValueAtTime(8.5, start);

      const bp2 = ctx.createBiquadFilter();
      bp2.type = 'bandpass';
      bp2.frequency.setValueAtTime(f2, start);
      bp2.Q.setValueAtTime(7.0, start);

      const g1 = ctx.createGain();
      g1.gain.setValueAtTime(vol, start);
      g1.gain.exponentialRampToValueAtTime(0.0005, start + 0.032);

      const g2 = ctx.createGain();
      g2.gain.setValueAtTime(vol * 0.55, start);
      g2.gain.exponentialRampToValueAtTime(0.0005, start + 0.024);

      src.connect(bp1);
      src.connect(bp2);
      bp1.connect(g1);
      bp2.connect(g2);
      g1.connect(ctx.destination);
      g2.connect(ctx.destination);
      src.start(start);
    });
  }

  /** Soft rice-paper fortune slip unfurling. */
  public playPaperUnfold() {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    [0, 0.09].forEach((offset, idx) => {
      const dur = idx === 0 ? 0.1 : 0.14;
      const len = Math.floor(ctx.sampleRate * dur);
      const buf = ctx.createBuffer(1, len, ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i++) {
        data[i] =
          (Math.random() * 2 - 1) * Math.sin((i / len) * Math.PI) * 0.28;
      }
      const src = ctx.createBufferSource();
      src.buffer = buf;
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(idx === 0 ? 2200 : 1750, now + offset);
      bp.Q.setValueAtTime(1.1, now + offset);
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.15, now + offset);
      gain.gain.exponentialRampToValueAtTime(0.001, now + offset + dur);
      src.connect(bp);
      bp.connect(gain);
      gain.connect(ctx.destination);
      src.start(now + offset);
    });
  }

  public playTempleBell() {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    [528, 1056, 1580].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(i === 0 ? 0.14 : i === 1 ? 0.05 : 0.02, now);
      gain.gain.exponentialRampToValueAtTime(0.0006, now + (i === 0 ? 1.8 : 1.1));
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 1.85);
    });
  }

  // =========================================================================
  // Station 3: 三十九號北埔擂茶 — Ingredients, Ceramic Mortar Grind, Hot Pour, Coaster
  // =========================================================================

  /**
   * Hyper-realistic distinct Foley when pouring tea leaves, sesame seeds,
   * roasted peanuts, or multi-grains into a grooved terracotta Lei Cha mortar.
   */
  public playIngredientPour(ingredientId: string) {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    if (ingredientId === 'tea') {
      // Crisp dry rolled tea leaves rustling & light brittle crackles landing in terracotta bowl
      const dur = 0.38;
      const len = Math.floor(ctx.sampleRate * dur);
      const buf = ctx.createBuffer(1, len, ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i++) {
        const env = Math.sin((i / len) * Math.PI);
        const crackle = Math.random() < 0.025 ? (Math.random() * 2 - 1) * 1.25 : 0;
        data[i] = ((Math.random() * 2 - 1) * 0.38 + crackle) * env;
      }
      const src = ctx.createBufferSource();
      src.buffer = buf;
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(3600, now);
      bp.frequency.exponentialRampToValueAtTime(2500, now + dur);
      bp.Q.setValueAtTime(1.15, now);
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.24, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + dur);
      src.connect(bp);
      bp.connect(gain);
      gain.connect(ctx.destination);
      src.start(now);
      return;
    }

    if (ingredientId === 'sesame') {
      // Realistic fine sesame seed shower (沙沙沙—簌簌簌): dense sandy pour + tiny ceramic seed patters
      const dur = 0.48;
      const len = Math.floor(ctx.sampleRate * dur);
      const buf = ctx.createBuffer(1, len, ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i++) {
        const t = i / len;
        const env = Math.pow(Math.sin(t * Math.PI), 0.7);
        // Micro-granular bursts for tiny sesame seeds cascading over pottery grooves
        const microTap = Math.random() < 0.065 ? (Math.random() * 2 - 1) * 1.3 : 0;
        data[i] = ((Math.random() * 2 - 1) * 0.42 + microTap) * env;
      }
      const src = ctx.createBufferSource();
      src.buffer = buf;
      const hp = ctx.createBiquadFilter();
      hp.type = 'bandpass';
      hp.frequency.setValueAtTime(5200, now);
      hp.frequency.linearRampToValueAtTime(4100, now + dur);
      hp.Q.setValueAtTime(0.85, now);
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.26, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + dur);
      src.connect(hp);
      hp.connect(gain);
      gain.connect(ctx.destination);
      src.start(now);

      // Tiny trailing sesame grains bouncing lightly on clay ridges
      for (let i = 0; i < 24; i++) {
        const t = now + 0.03 + i * 0.017 + Math.random() * 0.015;
        const grainLen = Math.floor(ctx.sampleRate * 0.008);
        const gBuf = ctx.createBuffer(1, grainLen, ctx.sampleRate);
        const gData = gBuf.getChannelData(0);
        for (let j = 0; j < grainLen; j++) {
          gData[j] = (Math.random() * 2 - 1) * Math.exp(-j / (grainLen * 0.25));
        }
        const gSrc = ctx.createBufferSource();
        gSrc.buffer = gBuf;
        const gBp = ctx.createBiquadFilter();
        gBp.type = 'bandpass';
        gBp.frequency.setValueAtTime(3800 + Math.random() * 2600, t);
        gBp.Q.setValueAtTime(4.5, t);
        const gGain = ctx.createGain();
        gGain.gain.setValueAtTime(0.075 * (1 - i / 30), t);
        gGain.gain.exponentialRampToValueAtTime(0.0005, t + 0.008);
        gSrc.connect(gBp);
        gBp.connect(gGain);
        gGain.connect(ctx.destination);
        gSrc.start(t);
      }
      return;
    }

    if (ingredientId === 'peanut') {
      // Realistic roasted peanut kernels tumbling & bouncing inside a thick ceramic mortar (叩喀—咕嚕叩叩)
      const drops = [0.0, 0.048, 0.088, 0.135, 0.19, 0.25, 0.32, 0.39];
      drops.forEach((baseOffset, idx) => {
        const energy = idx < 5 ? 1.0 : 0.65;
        // Main impact + smaller second bounce
        [0, 0.042 + Math.random() * 0.014].forEach((bounceDelay, bIdx) => {
          const t = now + baseOffset + bounceDelay;
          const amp = (bIdx === 0 ? 0.16 : 0.07) * energy;

          // Hard terracotta/peanut impact transient
          const hitLen = Math.floor(ctx.sampleRate * 0.014);
          const hitBuf = ctx.createBuffer(1, hitLen, ctx.sampleRate);
          const hitData = hitBuf.getChannelData(0);
          for (let j = 0; j < hitLen; j++) {
            hitData[j] = (Math.random() * 2 - 1) * Math.exp(-j / (hitLen * 0.18));
          }
          const hitSrc = ctx.createBufferSource();
          hitSrc.buffer = hitBuf;
          const hitBp = ctx.createBiquadFilter();
          hitBp.type = 'bandpass';
          hitBp.frequency.setValueAtTime(1950 + Math.random() * 900, t);
          hitBp.Q.setValueAtTime(3.0, t);
          const hitGain = ctx.createGain();
          hitGain.gain.setValueAtTime(amp * 1.35, t);
          hitGain.gain.exponentialRampToValueAtTime(0.0008, t + 0.014);
          hitSrc.connect(hitBp);
          hitBp.connect(hitGain);
          hitGain.connect(ctx.destination);
          hitSrc.start(t);

          // Roasted nut dry woody-ceramic clink resonance
          const clink = ctx.createOscillator();
          const clinkGain = ctx.createGain();
          clink.type = 'triangle';
          const freq = 660 + Math.random() * 380;
          clink.frequency.setValueAtTime(freq, t);
          clink.frequency.exponentialRampToValueAtTime(freq * 0.52, t + 0.028);
          clinkGain.gain.setValueAtTime(amp * 0.9, t);
          clinkGain.gain.exponentialRampToValueAtTime(0.0008, t + 0.032);
          clink.connect(clinkGain);
          clinkGain.connect(ctx.destination);
          clink.start(t);
          clink.stop(t + 0.036);

          // Low hollow ceramic mortar body thud on primary hits
          if (bIdx === 0 && idx % 2 === 0) {
            const bowl = ctx.createOscillator();
            const bowlGain = ctx.createGain();
            bowl.type = 'sine';
            bowl.frequency.setValueAtTime(245 + Math.random() * 45, t);
            bowl.frequency.exponentialRampToValueAtTime(165, t + 0.045);
            bowlGain.gain.setValueAtTime(0.065, t);
            bowlGain.gain.exponentialRampToValueAtTime(0.0006, t + 0.05);
            bowl.connect(bowlGain);
            bowlGain.connect(ctx.destination);
            bowl.start(t);
            bowl.stop(t + 0.055);
          }
        });
      });
      return;
    }

    // Multi-grains ('grains' 五穀): Layered dry brown rice, buckwheat, oats & pumpkin seeds cascade (嘩啦—啪啦沙沙)
    const dur = 0.46;
    const len = Math.floor(ctx.sampleRate * dur);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      const env = Math.sin((i / len) * Math.PI);
      const seedPop = Math.random() < 0.045 ? (Math.random() * 2 - 1) * 1.4 : 0;
      data[i] = ((Math.random() * 2 - 1) * 0.35 + seedPop) * env;
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(3200, now);
    bp.frequency.linearRampToValueAtTime(2200, now + dur);
    bp.Q.setValueAtTime(0.95, now);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.22, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + dur);
    src.connect(bp);
    bp.connect(gain);
    gain.connect(ctx.destination);
    src.start(now);

    // Mixed-weight dry grain kernels pattering on ceramic ridges
    for (let i = 0; i < 16; i++) {
      const t = now + i * 0.024 + Math.random() * 0.018;
      const isLargerSeed = i % 3 === 0;
      const osc = ctx.createOscillator();
      const kGain = ctx.createGain();
      osc.type = 'triangle';
      const f = isLargerSeed ? 1050 + Math.random() * 520 : 1950 + Math.random() * 1100;
      osc.frequency.setValueAtTime(f, t);
      osc.frequency.exponentialRampToValueAtTime(f * 0.58, t + 0.022);
      kGain.gain.setValueAtTime(isLargerSeed ? 0.085 : 0.055, t);
      kGain.gain.exponentialRampToValueAtTime(0.0006, t + 0.026);
      osc.connect(kGain);
      kGain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.03);
    }
  }

  /**
   * Realistic ceramic-ridge + guava-wood pestle grinding sound.
   * Evolves smoothly from gritty dry crunch (0%) to rich silky oily paste rub (100%).
   */
  public playMortarGrind(progressPct = 30) {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const p = Math.max(0, Math.min(100, progressPct)) / 100;
    const dur = 0.13;
    const len = Math.floor(ctx.sampleRate * dur);
    const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buffer.getChannelData(0);

    for (let i = 0; i < len; i++) {
      const env = Math.sin((i / len) * Math.PI);
      const grain = Math.random() * 2 - 1;
      // More dry nut/leaf crunches early on; smoother friction once oils release
      const crunch =
        Math.random() < (1 - p) * 0.035 ? (Math.random() * 2 - 1) * 1.4 : 0;
      data[i] = (grain * 0.42 + crunch) * env;
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    // Shift timbre from coarse high-mid scrape (~1100Hz) down to velvety paste glide (~460Hz)
    filter.frequency.setValueAtTime(1150 - p * 680, now);
    filter.Q.setValueAtTime(1.15 + p * 0.9, now);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.22 - p * 0.06, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + dur);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    noise.start(now);

    // Subtle ceramic bowl low body hum from wood pestle friction
    const body = ctx.createOscillator();
    const bodyGain = ctx.createGain();
    body.type = 'sine';
    body.frequency.setValueAtTime(180 + Math.random() * 35, now);
    body.frequency.linearRampToValueAtTime(145, now + dur);
    bodyGain.gain.setValueAtTime(0.045, now);
    bodyGain.gain.exponentialRampToValueAtTime(0.0008, now + dur);
    body.connect(bodyGain);
    bodyGain.connect(ctx.destination);
    body.start(now);
    body.stop(now + dur + 0.02);
  }

  public playGrindTick(progressPct = 35) {
    this.playMortarGrind(progressPct);
  }

  /** Tactile ceramic/wood coaster imprint click when customizing phrase or glaze color. */
  public playWoodCarve() {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(640, now);
    osc.frequency.exponentialRampToValueAtTime(260, now + 0.055);
    gain.gain.setValueAtTime(0.14, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.065);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.07);
  }

  public playWaterPour(durationSec = 2.4) {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const sampleCount = Math.floor(ctx.sampleRate * durationSec);
    const buffer = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
    const data = buffer.getChannelData(0);

    let b0 = 0;
    let b1 = 0;
    let b2 = 0;
    for (let i = 0; i < sampleCount; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.997 * b0 + white * 0.029;
      b1 = 0.985 * b1 + white * 0.032;
      b2 = 0.95 * b2 + white * 0.048;
      data[i] = (b0 + b1 + b2 + white * 0.04) * 1.4;
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const bandpass = ctx.createBiquadFilter();
    bandpass.type = 'bandpass';
    bandpass.frequency.setValueAtTime(560, now);
    bandpass.frequency.exponentialRampToValueAtTime(
      1180,
      now + durationSec * 0.92
    );
    bandpass.Q.setValueAtTime(1.8, now);

    const lowpass = ctx.createBiquadFilter();
    lowpass.type = 'lowpass';
    lowpass.frequency.setValueAtTime(2400, now);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.24, now + 0.22);
    gain.gain.setValueAtTime(0.22, now + durationSec - 0.35);
    gain.gain.exponentialRampToValueAtTime(0.001, now + durationSec);

    noise.connect(bandpass);
    bandpass.connect(lowpass);
    lowpass.connect(gain);
    gain.connect(ctx.destination);
    noise.start(now);
    noise.stop(now + durationSec + 0.05);

    for (let i = 0; i < 8; i++) {
      const t =
        now + 0.25 + (i * (durationSec - 0.55)) / 8 + Math.random() * 0.08;
      const osc = ctx.createOscillator();
      const dropGain = ctx.createGain();
      osc.type = 'sine';
      const baseFreq = 520 + i * 55 + Math.random() * 140;
      osc.frequency.setValueAtTime(baseFreq, t);
      osc.frequency.exponentialRampToValueAtTime(baseFreq * 1.45, t + 0.065);
      dropGain.gain.setValueAtTime(0.001, t);
      dropGain.gain.linearRampToValueAtTime(0.032, t + 0.015);
      dropGain.gain.exponentialRampToValueAtTime(0.0005, t + 0.08);
      osc.connect(dropGain);
      dropGain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.09);
    }
  }

  // =========================================================================
  // Station 4: 鄒記菜包 — Knead Dough, Stir Batter, Pinch, Mold, Leaf, Steamer, Fire
  // =========================================================================

  /** Soft, damp, elastic rice-dough palm knead & pat on wooden workbench. */
  public playDoughKnead() {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    // Soft elastic palm thump
    const osc = ctx.createOscillator();
    const oGain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(140 + Math.random() * 25, now);
    osc.frequency.exponentialRampToValueAtTime(64, now + 0.09);
    oGain.gain.setValueAtTime(0.18, now);
    oGain.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
    osc.connect(oGain);
    oGain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.12);

    // Subtle damp dough squish texture
    const dur = 0.09;
    const len = Math.floor(ctx.sampleRate * dur);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.sin((i / len) * Math.PI) * 0.3;
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const lp = ctx.createBiquadFilter();
    lp.type = 'bandpass';
    lp.frequency.setValueAtTime(420, now);
    lp.frequency.linearRampToValueAtTime(680, now + dur);
    lp.Q.setValueAtTime(1.4, now);
    const nGain = ctx.createGain();
    nGain.gain.setValueAtTime(0.12, now);
    nGain.gain.exponentialRampToValueAtTime(0.001, now + dur);
    src.connect(lp);
    lp.connect(nGain);
    nGain.connect(ctx.destination);
    src.start(now);
  }

  /** Smooth rice-batter swirl inside celadon bowl (水粄調漿). */
  public playBatterStir() {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const dur = 0.16;
    const len = Math.floor(ctx.sampleRate * dur);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.sin((i / len) * Math.PI) * 0.25;
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(520, now);
    bp.frequency.exponentialRampToValueAtTime(1100, now + dur);
    bp.Q.setValueAtTime(2.6, now);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.16, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + dur);
    src.connect(bp);
    bp.connect(gain);
    gain.connect(ctx.destination);
    src.start(now);

    // Delicate porcelain rim brush chime
    const clink = ctx.createOscillator();
    const cGain = ctx.createGain();
    clink.type = 'sine';
    clink.frequency.setValueAtTime(1680 + Math.random() * 140, now + 0.04);
    cGain.gain.setValueAtTime(0.025, now + 0.04);
    cGain.gain.exponentialRampToValueAtTime(0.0005, now + 0.14);
    clink.connect(cGain);
    cGain.connect(ctx.destination);
    clink.start(now + 0.04);
    clink.stop(now + 0.15);
  }

  /** Soft spoon scoop & gentle filling plop onto rice dough. */
  public playFillingScoop() {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(280, now);
    osc.frequency.exponentialRampToValueAtTime(175, now + 0.075);
    gain.gain.setValueAtTime(0.14, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.085);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.09);
  }

  /** Tactile soft pinch pop when folding pig-cage pleats (捏豬籠褶紋). */
  public playDoughPinch(stepIdx = 0) {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    const base = 300 + stepIdx * 42;
    osc.frequency.setValueAtTime(base, now);
    osc.frequency.exponentialRampToValueAtTime(base * 1.38, now + 0.055);
    gain.gain.setValueAtTime(0.13, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.07);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.08);
  }

  /** Solid carved-wood mold press for Red Turtle Cake (紅龜粄木模壓印). */
  public playWoodMoldStamp() {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    [195, 390].forEach((f, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = idx === 0 ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(f, now);
      osc.frequency.exponentialRampToValueAtTime(f * 0.48, now + 0.11);
      gain.gain.setValueAtTime(idx === 0 ? 0.24 : 0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.13);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.14);
    });
  }

  /** Crisp celadon porcelain bowl tap (輕敲青花碗震出氣泡). */
  public playBowlTap() {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    [1320, 2680].forEach((f, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, now);
      gain.gain.setValueAtTime(idx === 0 ? 0.12 : 0.04, now);
      gain.gain.exponentialRampToValueAtTime(0.0005, now + (idx === 0 ? 0.34 : 0.18));
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.36);
    });
  }

  /** Fresh bamboo / pomelo leaf rustle when laying down the steamer leaf pad. */
  public playLeafRustle() {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const dur = 0.24;
    const len = Math.floor(ctx.sampleRate * dur);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      const t = i / len;
      data[i] = (Math.random() * 2 - 1) * Math.sin(t * Math.PI) * 0.34;
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(2800, now);
    bp.frequency.exponentialRampToValueAtTime(1600, now + dur);
    bp.Q.setValueAtTime(1.1, now);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.2, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + dur);
    src.connect(bp);
    bp.connect(gain);
    gain.connect(ctx.destination);
    src.start(now);
  }

  /** Hollow woven-bamboo steamer basket settling onto the workbench. */
  public playBambooSteamerPlace() {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    // Double woven bamboo clack
    [0, 0.065].forEach((offset, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      const f = idx === 0 ? 310 : 420;
      osc.frequency.setValueAtTime(f, now + offset);
      osc.frequency.exponentialRampToValueAtTime(f * 0.52, now + offset + 0.07);
      gain.gain.setValueAtTime(idx === 0 ? 0.2 : 0.11, now + offset);
      gain.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.085);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + offset);
      osc.stop(now + offset + 0.095);
    });
  }

  /** Warm brick wood-stove crackle & flare when lighting or stoking the hearth fire. */
  public playFireCrackle() {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const dur = 0.38;
    const len = Math.floor(ctx.sampleRate * dur);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      const env = Math.sin((i / len) * Math.PI);
      const pop = Math.random() < 0.008 ? (Math.random() * 2 - 1) * 1.5 : 0;
      data[i] = ((Math.random() * 2 - 1) * 0.3 + pop) * env;
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;

    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(1450, now);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.24, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + dur);

    src.connect(lp);
    lp.connect(gain);
    gain.connect(ctx.destination);
    src.start(now);
  }

  /** Gentle hissing bamboo-steamer vapor puff during active steaming. */
  public playSteamHiss() {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const dur = 0.55;
    const len = Math.floor(ctx.sampleRate * dur);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.sin((i / len) * Math.PI) * 0.25;
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;

    const hp = ctx.createBiquadFilter();
    hp.type = 'bandpass';
    hp.frequency.setValueAtTime(2600, now);
    hp.Q.setValueAtTime(0.8, now);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.09, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + dur);

    src.connect(hp);
    hp.connect(gain);
    gain.connect(ctx.destination);
    src.start(now);
  }

  /** Dramatic rising hot-steam billow + hollow bamboo lid lift when opening the steamer. */
  public playSteamerLidLift() {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    // 1. Hollow bamboo lid clack
    const lid = ctx.createOscillator();
    const lidGain = ctx.createGain();
    lid.type = 'triangle';
    lid.frequency.setValueAtTime(380, now);
    lid.frequency.exponentialRampToValueAtTime(210, now + 0.08);
    lidGain.gain.setValueAtTime(0.16, now);
    lidGain.gain.exponentialRampToValueAtTime(0.001, now + 0.095);
    lid.connect(lidGain);
    lidGain.connect(ctx.destination);
    lid.start(now);
    lid.stop(now + 0.1);

    // 2. Lush warm steam billow whoosh
    const dur = 0.85;
    const len = Math.floor(ctx.sampleRate * dur);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      const t = i / len;
      data[i] = (Math.random() * 2 - 1) * Math.pow(1 - t, 0.7) * Math.min(1, t * 7);
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;

    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(1400, now + 0.04);
    bp.frequency.exponentialRampToValueAtTime(3400, now + 0.35);
    bp.frequency.exponentialRampToValueAtTime(1800, now + dur);
    bp.Q.setValueAtTime(0.75, now);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.22, now + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.001, now + dur);

    src.connect(bp);
    bp.connect(gain);
    gain.connect(ctx.destination);
    src.start(now + 0.04);

    // 3. Warm celebratory rice-aroma chord
    [392.0, 493.88, 587.33].forEach((f, idx) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, now + 0.18 + idx * 0.07);
      g.gain.setValueAtTime(0.001, now + 0.18 + idx * 0.07);
      g.gain.linearRampToValueAtTime(0.07, now + 0.22 + idx * 0.07);
      g.gain.exponentialRampToValueAtTime(0.0008, now + 0.9 + idx * 0.07);
      osc.connect(g);
      g.connect(ctx.destination);
      osc.start(now + 0.18 + idx * 0.07);
      osc.stop(now + 0.95 + idx * 0.07);
    });
  }

  // =========================================================================
  // Station 5: 姜阿新洋樓、金廣福公館 — 16mm Projector, Heritage Seals, Slider
  // =========================================================================

  /** Vintage 16mm documentary film-projector reel click & mechanical gate clack. */
  public playProjectorClick() {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    [0, 0.042].forEach((delay, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'square';
      osc.frequency.setValueAtTime(idx === 0 ? 1150 : 860, now + delay);
      osc.frequency.exponentialRampToValueAtTime(240, now + delay + 0.025);
      gain.gain.setValueAtTime(0.09, now + delay);
      gain.gain.exponentialRampToValueAtTime(0.0008, now + delay + 0.03);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + delay);
      osc.stop(now + delay + 0.035);
    });
  }

  /** Throttled subtle mechanical slide tick for before/after comparison sliders. */
  public playSliderSweep() {
    const nowMs = Date.now();
    if (nowMs - this.lastSliderTickMs < 85) return;
    this.lastSliderTickMs = nowMs;

    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(1450 + Math.random() * 220, now);
    gain.gain.setValueAtTime(0.032, now);
    gain.gain.exponentialRampToValueAtTime(0.0005, now + 0.018);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.022);
  }

  /** Resonant jade/stone seal lock-in chime for correct architecture answers. */
  public playSealCarveCorrect() {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    // Crisp stone seal tap followed by warm pentatonic fifth
    const tap = ctx.createOscillator();
    const tapGain = ctx.createGain();
    tap.type = 'triangle';
    tap.frequency.setValueAtTime(420, now);
    tap.frequency.exponentialRampToValueAtTime(160, now + 0.05);
    tapGain.gain.setValueAtTime(0.16, now);
    tapGain.gain.exponentialRampToValueAtTime(0.001, now + 0.06);
    tap.connect(tapGain);
    tapGain.connect(ctx.destination);
    tap.start(now);
    tap.stop(now + 0.065);

    [523.25, 659.25, 783.99].forEach((f, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, now + 0.05 + idx * 0.075);
      gain.gain.setValueAtTime(0.001, now + 0.05 + idx * 0.075);
      gain.gain.linearRampToValueAtTime(0.1, now + 0.07 + idx * 0.075);
      gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.58 + idx * 0.075);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + 0.05 + idx * 0.075);
      osc.stop(now + 0.62 + idx * 0.075);
    });
  }

  /** Gentle muted double wood knock when an architectural quiz answer is wrong. */
  public playWoodKnockWrong() {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    [0, 0.1].forEach((offset, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      const f = idx === 0 ? 250 : 195;
      osc.frequency.setValueAtTime(f, now + offset);
      osc.frequency.exponentialRampToValueAtTime(f * 0.65, now + offset + 0.065);
      gain.gain.setValueAtTime(0.14, now + offset);
      gain.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.075);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + offset);
      osc.stop(now + offset + 0.08);
    });
  }

  // =========================================================================
  // Station 6: 鄧南光影像紀念館 — Leica Shutter + Film Advance, Sprocket Winder, Lens Click
  // =========================================================================

  /** Ultra-authentic Leica mechanical cloth focal-plane shutter + metallic film-advance wind. */
  public playShutterClick() {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    // 1. Focal-plane shutter curtain release (two crisp metallic transients)
    [0, 0.048].forEach((delay, idx) => {
      const bufferSize = Math.floor(ctx.sampleRate * 0.032);
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.22));
      }
      const noise = ctx.createBufferSource();
      noise.buffer = buffer;

      const filter = ctx.createBiquadFilter();
      filter.type = 'highpass';
      filter.frequency.setValueAtTime(idx === 0 ? 1900 : 1350, now + delay);

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.28, now + delay);
      gain.gain.exponentialRampToValueAtTime(0.001, now + delay + 0.032);

      noise.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      noise.start(now + delay);
    });

    // 2. Crisp metallic film-advance gear ratchet wind (0.14s after shutter)
    for (let i = 0; i < 4; i++) {
      const t = now + 0.14 + i * 0.028;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'square';
      osc.frequency.setValueAtTime(2100 + i * 110, t);
      osc.frequency.exponentialRampToValueAtTime(900, t + 0.015);
      gain.gain.setValueAtTime(0.042, t);
      gain.gain.exponentialRampToValueAtTime(0.0005, t + 0.018);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.022);
    }
  }

  /** Crisp 35mm sprocket-gear film winder ratchet click when pulling the film strip. */
  public playFilmWinderTick() {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(1850 + Math.random() * 240, now);
    osc.frequency.exponentialRampToValueAtTime(680, now + 0.018);
    gain.gain.setValueAtTime(0.065, now);
    gain.gain.exponentialRampToValueAtTime(0.0006, now + 0.022);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.026);
  }

  /** Subtle brass Leica lens aperture/focus detent click. */
  public playLensFocusClick() {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(2400, now);
    osc.frequency.exponentialRampToValueAtTime(950, now + 0.018);
    gain.gain.setValueAtTime(0.085, now);
    gain.gain.exponentialRampToValueAtTime(0.0006, now + 0.024);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.028);
  }

  /** Mechanical lens focusing ring micro-clicks followed by a soft dual-beep focus lock confirmation. */
  public playCameraFocusLock() {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    // 1. Subtle mechanical lens helicoid focus-ring ticks (0s -> 0.28s)
    [0.02, 0.09, 0.17, 0.25].forEach((offset, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      const baseFreq = 1400 + idx * 140;
      osc.frequency.setValueAtTime(baseFreq, now + offset);
      osc.frequency.exponentialRampToValueAtTime(baseFreq * 0.55, now + offset + 0.022);
      gain.gain.setValueAtTime(0.045, now + offset);
      gain.gain.exponentialRampToValueAtTime(0.0005, now + offset + 0.028);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + offset);
      osc.stop(now + offset + 0.032);
    });

    // 2. Crisp gentle camera AF focus-lock double chirp (at 0.36s & 0.44s)
    [0.36, 0.435].forEach((offset, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(idx === 0 ? 1980 : 2460, now + offset);
      gain.gain.setValueAtTime(0.0005, now + offset);
      gain.gain.linearRampToValueAtTime(0.068, now + offset + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.0005, now + offset + 0.055);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + offset);
      osc.stop(now + offset + 0.062);
    });
  }

  /** Crisp, playful rice-batter air-bubble pop SFX for Station 4 traditional Shuiban. */
  public playBubblePop() {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(340, now);
    osc.frequency.exponentialRampToValueAtTime(980, now + 0.048);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.15, now + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0006, now + 0.075);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.082);
  }

  // =========================================================================
  // Page 7: 樟木藏珍寶盒 — Antique Brass Clasp + Wooden Creak + Treasure Chime
  // =========================================================================

  /** Antique brass butterfly-clasp click + camphor-wood lid creak + shimmering chord. */
  public playWoodenChestOpen() {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    // 1. Metallic brass clasp unlatch click
    const clasp = ctx.createOscillator();
    const cGain = ctx.createGain();
    clasp.type = 'square';
    clasp.frequency.setValueAtTime(2600, now);
    clasp.frequency.exponentialRampToValueAtTime(840, now + 0.03);
    cGain.gain.setValueAtTime(0.09, now);
    cGain.gain.exponentialRampToValueAtTime(0.0008, now + 0.04);
    clasp.connect(cGain);
    cGain.connect(ctx.destination);
    clasp.start(now);
    clasp.stop(now + 0.045);

    // 2. Warm antique wooden hinge creak
    const creak = ctx.createOscillator();
    const crGain = ctx.createGain();
    creak.type = 'sawtooth';
    creak.frequency.setValueAtTime(190, now + 0.06);
    creak.frequency.linearRampToValueAtTime(295, now + 0.24);
    creak.frequency.linearRampToValueAtTime(240, now + 0.34);
    const crFilter = ctx.createBiquadFilter();
    crFilter.type = 'bandpass';
    crFilter.frequency.setValueAtTime(520, now + 0.06);
    crFilter.Q.setValueAtTime(4.5, now + 0.06);
    crGain.gain.setValueAtTime(0.001, now + 0.06);
    crGain.gain.linearRampToValueAtTime(0.06, now + 0.14);
    crGain.gain.exponentialRampToValueAtTime(0.0008, now + 0.36);
    creak.connect(crFilter);
    crFilter.connect(crGain);
    crGain.connect(ctx.destination);
    creak.start(now + 0.06);
    creak.stop(now + 0.38);

    // 3. Luminous D-major pentatonic treasure shimmer
    const notes = [293.66, 369.99, 440.0, 587.33, 739.99, 880.0];
    notes.forEach((f, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      const t = now + 0.28 + idx * 0.075;
      osc.frequency.setValueAtTime(f, t);
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.11, t + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0006, t + 0.95);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 1.0);
    });
  }

  // =========================================================================
  // Station 5 Documentary Micro-Film Dedicated Soundtrack (auto-ducks scene BGM)
  // =========================================================================

  private scheduleFilmPluck(
    ctx: AudioContext,
    dest: AudioNode,
    freq: number,
    volume: number,
    duration: number,
    delaySec = 0
  ) {
    const start = ctx.currentTime + delaySec;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, start);
    gain.gain.setValueAtTime(0.0005, start);
    gain.gain.linearRampToValueAtTime(volume, start + 0.018);
    gain.gain.exponentialRampToValueAtTime(0.0005, start + duration);
    osc.connect(gain);
    gain.connect(dest);
    osc.start(start);
    osc.stop(start + duration + 0.04);

    const overtone = ctx.createOscillator();
    const overGain = ctx.createGain();
    overtone.type = 'sine';
    overtone.frequency.setValueAtTime(freq * 2, start);
    overGain.gain.setValueAtTime(0.0003, start);
    overGain.gain.linearRampToValueAtTime(volume * 0.28, start + 0.012);
    overGain.gain.exponentialRampToValueAtTime(0.0003, start + duration * 0.55);
    overtone.connect(overGain);
    overGain.connect(dest);
    overtone.start(start);
    overtone.stop(start + duration * 0.6);
  }

  private playFilmBeat() {
    if (!this.enabled || !this.ctx || !this.filmFilter) {
      this.stopFilmMusic();
      return;
    }

    const ctx = this.ctx;
    const dest = this.filmFilter;

    // 《茶金》戲劇配樂風格微電影主題（4/4 史詩弦樂與豎琴鋼琴，與背景的 3/4 洋樓圓舞曲完全不同）
    // 1. 金廣福公館篇：D 小調深沉大提琴與獨奏小提琴行板（蒼茫開庄史詩感）
    const jgfMelody: (number | null)[] = [
      293.66, null, 349.23, 440.0, 523.25, null, 440.0, 392.0,
      349.23, null, 329.63, 293.66, 329.63, null, null, null,
      440.0, null, 523.25, 587.33, 659.25, null, 587.33, 523.25,
      440.0, 392.0, 349.23, 329.63, 293.66, null, null, null,
    ];
    const jgfHarp: (number | null)[] = [
      null, 220.0, null, 293.66, null, 261.63, null, 220.0,
      null, 174.61, null, 220.0, null, 164.81, 220.0, null,
      null, 293.66, null, 349.23, null, 329.63, null, 261.63,
      null, 220.0, null, 246.94, null, 220.0, 146.83, null,
    ];
    const jgfBass: (number | null)[] = [
      146.83, null, null, null, 130.81, null, null, null,
      116.54, null, null, null, 110.0, null, null, null,
      146.83, null, null, null, 164.81, null, null, null,
      116.54, null, 110.0, null, 146.83, null, null, null,
    ];

    // 2. 姜阿新洋樓篇：C 小調轉 Eb 大調《茶金》浪漫戲劇弦樂序曲（茶葉遠航與時代微光）
    const jiangMelody: (number | null)[] = [
      523.25, null, 587.33, 622.25, 783.99, null, 698.46, 622.25,
      587.33, null, 466.16, 523.25, 622.25, null, null, null,
      698.46, null, 783.99, 830.61, 783.99, null, 622.25, 587.33,
      523.25, 587.33, 622.25, 587.33, 523.25, null, null, null,
    ];
    const jiangHarp: (number | null)[] = [
      null, 261.63, null, 311.13, null, 392.0, null, 311.13,
      null, 233.08, null, 311.13, null, 261.63, 311.13, null,
      null, 349.23, null, 415.3, null, 311.13, null, 293.66,
      null, 261.63, null, 293.66, null, 261.63, 196.0, null,
    ];
    const jiangBass: (number | null)[] = [
      130.81, null, null, null, 155.56, null, null, null,
      116.54, null, null, null, 130.81, null, null, null,
      174.61, null, null, null, 155.56, null, null, null,
      138.59, null, 146.83, null, 130.81, null, null, null,
    ];

    const idx = this.filmStep % 32;
    const isJgf = this.filmMood === 'jinguangfu';
    const melody = isJgf ? jgfMelody : jiangMelody;
    const harp = isJgf ? jgfHarp : jiangHarp;
    const bass = isJgf ? jgfBass : jiangBass;

    const melodyNote = melody[idx];
    const harpNote = harp[idx];
    const bassNote = bass[idx];

    if (melodyNote) {
      // Sweeping bowed strings lead for Gold Leaf dramatic film feel
      this.scheduleBgmVoice(ctx, dest, 'celloStrings', melodyNote, 0.135, 1.75, 0);
      this.scheduleFilmPluck(ctx, dest, melodyNote, 0.052, 1.35, 0.04);
    }

    if (harpNote) {
      // Delicate arpeggiated harp/piano pulse underneath
      this.scheduleFilmPluck(ctx, dest, harpNote, 0.068, 1.45, 0);
    }

    if (bassNote) {
      // Deep warm contrabass / cello sustain
      this.scheduleBgmVoice(ctx, dest, 'celloStrings', bassNote, 0.11, 2.3, 0);
    }

    this.filmStep += 1;
  }

  public startFilmMusic(mood: FilmMusicMood = 'jinguangfu') {
    this.filmMood = mood;
    if (this.filmTimer !== null) {
      this.setFilmMusicMood(mood);
      return;
    }

    const ctx = this.getContext();
    if (!ctx) return;

    // Pause scene BGM cleanly so the documentary soundtrack plays without clashing
    this.stopSceneBgmInternal();

    const now = ctx.currentTime;

    const masterGain = ctx.createGain();
    masterGain.gain.setValueAtTime(0.0005, now);
    masterGain.gain.linearRampToValueAtTime(0.84, now + 0.9);

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(2400, now);
    filter.Q.setValueAtTime(0.7, now);

    filter.connect(masterGain);
    masterGain.connect(ctx.destination);

    this.filmMasterGain = masterGain;
    this.filmFilter = filter;
    this.filmStep = 0;

    const droneFreqs = mood === 'jinguangfu' ? [146.83, 220.0] : [130.81, 196.0];
    this.filmDroneOscs = droneFreqs.map((f, i) => {
      const osc = ctx.createOscillator();
      const padGain = ctx.createGain();
      osc.type = i === 0 ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(f, now);
      padGain.gain.setValueAtTime(0.0005, now);
      padGain.gain.linearRampToValueAtTime(i === 0 ? 0.032 : 0.015, now + 1.4);
      osc.connect(padGain);
      padGain.connect(filter);
      osc.start(now);
      return osc;
    });

    this.playFilmBeat();
    this.filmTimer = window.setInterval(() => {
      this.playFilmBeat();
    }, 470);
  }

  public setFilmMusicMood(mood: FilmMusicMood) {
    if (this.filmMood === mood) return;
    this.filmMood = mood;
    if (!this.ctx || this.filmDroneOscs.length === 0) return;

    const now = this.ctx.currentTime;
    const targetFreqs = mood === 'jinguangfu' ? [146.83, 220.0] : [130.81, 196.0];
    this.filmDroneOscs.forEach((osc, i) => {
      const target = targetFreqs[i];
      if (target) {
        try {
          osc.frequency.cancelScheduledValues(now);
          osc.frequency.setValueAtTime(osc.frequency.value, now);
          osc.frequency.exponentialRampToValueAtTime(target, now + 1.2);
        } catch {
          // Ignore if oscillator already stopped
        }
      }
    });
  }

  public stopFilmMusic() {
    const wasPlaying = this.filmTimer !== null || this.filmMasterGain !== null;
    if (this.filmTimer !== null) {
      window.clearInterval(this.filmTimer);
      this.filmTimer = null;
    }

    const masterGain = this.filmMasterGain;
    const oscs = this.filmDroneOscs;
    const ctx = this.ctx;

    this.filmMasterGain = null;
    this.filmFilter = null;
    this.filmDroneOscs = [];

    if (ctx && masterGain) {
      const now = ctx.currentTime;
      try {
        masterGain.gain.cancelScheduledValues(now);
        masterGain.gain.setValueAtTime(Math.max(masterGain.gain.value, 0.001), now);
        masterGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.32);
      } catch {
        // Ignore ramp errors
      }
      oscs.forEach((osc) => {
        try {
          osc.stop(now + 0.36);
        } catch {
          // Ignore already stopped
        }
      });
    } else {
      oscs.forEach((osc) => {
        try {
          osc.stop();
        } catch {
          // Ignore
        }
      });
    }

    // Resume the ambient scene BGM smoothly if sound is still enabled
    if (wasPlaying && this.enabled && this.desiredSceneId) {
      this.startSceneBgmInternal(this.desiredSceneId);
    }
  }
}

export const soundEngine = new SoundEngine();
