import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Feather,
  Heart,
  Landmark,
  Lock,
  RefreshCw,
  RotateCw,
  Scale,
  Shield,
  Users,
} from 'lucide-react';
import { ASSETS } from '../../data/assets';
import {
  CHARACTER_ORDER,
  CHARACTER_PROFILES,
  CharacterIconKey,
  CharacterId,
  LITERARY_QUIZ_QUESTIONS,
  QuizOption,
} from '../../data/gameContent';
import { InkImage } from '../InkImage';
import { SealStamp } from '../SealStamp';
import { soundEngine } from '../../utils/sound';

interface Station1LiteratureProps {
  existingResult: CharacterId | null;
  isCompleted: boolean;
  onSaveResult: (result: CharacterId) => void;
  onComplete: () => void;
}

const PORTRAIT_MAP: Record<CharacterId, string> = {
  ruozhang: ASSETS.charRuozhang,
  ruoli: ASSETS.charRuoli,
  huangmu: ASSETS.charHuangmu,
  huangfu: ASSETS.charHuangfu,
  qiuying: ASSETS.charQiuying,
};

const OPTION_PREFIX = ['甲', '乙', '丙', '丁', '戊'];
const CHINESE_NUMERALS = ['壹', '貳', '參', '肆', '伍', '陸'];
const TRAIT_INDEX = ['一', '二', '三', '四'];

const HALL_FOOTNOTES = [
  {
    tag: '館舍紀事 · 北埔公學校日式宿舍',
    text: '龍瑛宗文學館前身為「北埔公學校日式宿舍」，正是作家少年求學之地。黑瓦雨淋板與門前木瓜樹影，至今仍靜靜映照著山城書香。',
  },
  {
    tag: '文壇星芒 · 1937〈植有木瓜樹的小鎮〉',
    text: '1937 年龍瑛宗以處女作〈植有木瓜樹的小鎮〉獲日本《改造》雜誌佳作推薦，以細膩清冷的筆觸書寫理想青年在現實夾縫中的微光。',
  },
  {
    tag: '家族書寫 · 〈黃家〉人物譜',
    text: '在〈黃家〉裡，若彰、若麗、黃父、黃母與秋鶯各自承載不同世代的渴望與牽絆——推開木門，你將在字裡行間照見自己的影子。',
  },
  {
    tag: '原稿用紙 · 青磁天色墨痕',
    text: '館內典藏珍貴手稿與復刻稿紙，一筆一劃記下客庄小鎮的微雨、書聲與時代嘆息，也呼應本站出自〈植有木瓜樹的小鎮〉「青磁色」第一版套色印記。',
  },
];

const CharacterIcon: React.FC<{
  iconKey: CharacterIconKey;
  className?: string;
  style?: React.CSSProperties;
}> = ({ iconKey, className = 'w-3.5 h-3.5', style }) => {
  switch (iconKey) {
    case 'scale':
      return <Scale className={className} style={style} aria-hidden="true" />;
    case 'feather':
      return <Feather className={className} style={style} aria-hidden="true" />;
    case 'shield':
      return <Shield className={className} style={style} aria-hidden="true" />;
    case 'landmark':
      return <Landmark className={className} style={style} aria-hidden="true" />;
    case 'heart':
      return <Heart className={className} style={style} aria-hidden="true" />;
  }
};

function countCharacterSelections(
  answers: (CharacterId | null)[]
): Record<CharacterId, number> {
  const counts: Record<CharacterId, number> = {
    ruozhang: 0,
    ruoli: 0,
    huangmu: 0,
    huangfu: 0,
    qiuying: 0,
  };
  for (const cid of answers) {
    if (cid) {
      counts[cid] += 1;
    }
  }
  return counts;
}

export const Station1Literature: React.FC<Station1LiteratureProps> = ({
  existingResult,
  isCompleted,
  onSaveResult,
  onComplete,
}) => {
  const [step, setStep] = useState<'quiz' | 'result'>(
    existingResult ? 'result' : 'quiz'
  );
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<(CharacterId | null)[]>(() =>
    LITERARY_QUIZ_QUESTIONS.map(() => null)
  );
  const [pendingIdx, setPendingIdx] = useState<number | null>(null);
  const [matchedId, setMatchedId] = useState<CharacterId | null>(existingResult);
  const [viewingId, setViewingId] = useState<CharacterId>(
    existingResult || 'ruozhang'
  );
  const [isFlipped, setIsFlipped] = useState(false);
  const [justStamped, setJustStamped] = useState(false);

  const transitionTimerRef = useRef<number | null>(null);

  const clearPendingTimer = () => {
    if (transitionTimerRef.current !== null) {
      window.clearTimeout(transitionTimerRef.current);
      transitionTimerRef.current = null;
    }
  };

  useEffect(() => {
    return () => clearPendingTimer();
  }, []);

  const handleSelectOption = (option: QuizOption, optIndex: number) => {
    if (pendingIdx !== null) return;
    soundEngine.playFountainPenWrite();

    const nextAnswers = [...answers];
    nextAnswers[currentIdx] = option.tendency;
    setAnswers(nextAnswers);
    setPendingIdx(optIndex);

    clearPendingTimer();
    transitionTimerRef.current = window.setTimeout(() => {
      transitionTimerRef.current = null;
      setPendingIdx(null);

      if (currentIdx + 1 < LITERARY_QUIZ_QUESTIONS.length) {
        setCurrentIdx(currentIdx + 1);
      } else {
        const counts = countCharacterSelections(nextAnswers);
        // 取最高分角色；若平手則優先採用最後一題選擇的角色
        let winner: CharacterId = option.tendency;
        let maxCount = counts[winner];
        for (const cid of CHARACTER_ORDER) {
          if (counts[cid] > maxCount) {
            maxCount = counts[cid];
            winner = cid;
          }
        }
        setMatchedId(winner);
        setViewingId(winner);
        onSaveResult(winner);
        setStep('result');
        setIsFlipped(false);
        soundEngine.playUnlockChime();
      }
    }, 240);
  };

  const handlePrevQuestion = () => {
    if (currentIdx <= 0) return;
    clearPendingTimer();
    setPendingIdx(null);
    soundEngine.playPageTurn();
    setCurrentIdx(currentIdx - 1);
  };

  const handleRestartQuiz = () => {
    clearPendingTimer();
    soundEngine.playPageTurn();
    setAnswers(LITERARY_QUIZ_QUESTIONS.map(() => null));
    setPendingIdx(null);
    setCurrentIdx(0);
    setStep('quiz');
    setIsFlipped(false);
  };

  const handleOpenGallery = (cid: CharacterId = matchedId || 'ruozhang') => {
    clearPendingTimer();
    setPendingIdx(null);
    soundEngine.playPageTurn();
    setViewingId(cid);
    setStep('result');
    setIsFlipped(false);
  };

  const handleSwitchCard = (cid: CharacterId) => {
    soundEngine.playCardFlip();
    setViewingId(cid);
    setIsFlipped(false);
  };

  const canStamp = isCompleted || matchedId !== null;

  const handleFinishStation = () => {
    if (!canStamp) {
      soundEngine.playWoodKnockWrong();
      return;
    }
    soundEngine.playStampThud();
    setJustStamped(true);
    onComplete();
  };

  const currentQuestion = LITERARY_QUIZ_QUESTIONS[currentIdx];
  const currentFootnote = HALL_FOOTNOTES[currentIdx % HALL_FOOTNOTES.length];
  const profile = CHARACTER_PROFILES[viewingId];
  const portraitSrc = PORTRAIT_MAP[viewingId];
  const isViewingMatched = matchedId === viewingId;
  const answerCounts = countCharacterSelections(answers);
  const answeredCount = answers.filter((a): a is CharacterId => a !== null).length;

  return (
    <div className="space-y-8">
      {/* 館舍門面刊頭：龍瑛宗文學館（北埔公學校日式宿舍 × 木瓜樹下的書齋） */}
      <header className="xuan-paper archive-frame overflow-hidden border border-[#3E352B]/32">
        <div className="relative aspect-[16/8.2] sm:aspect-[16/6.8] w-full overflow-hidden bg-[#1D252C]">
          <img
            src={ASSETS.longHallHero}
            alt="北埔龍瑛宗文學館日式木構宿舍與木瓜樹水彩繪卷"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover object-center select-none"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-[#161F29]/92 via-[#161F29]/36 to-transparent"
          />

          {/* 右上角直書木構館舍小牌 */}
          <div
            aria-hidden="true"
            className="hidden sm:flex flex-col items-center absolute top-4 right-5 px-2.5 py-3 bg-[#FAF5E9]/94 border border-[#1D4B8F]/45 text-[#1F2C38] font-serif-tc text-[11px] tracking-[0.3em] shadow-sm"
            style={{ writingMode: 'vertical-rl' }}
          >
            木瓜樹下的書齋
          </div>

          <div className="absolute inset-x-0 bottom-0 p-5 sm:p-7 flex flex-col sm:flex-row sm:items-end justify-between gap-3 text-[#F9F5EB]">
            <div className="space-y-1.5 max-w-2xl">
              <p className="text-[11px] sm:text-xs tracking-[0.26em] text-[#C8DAF0] font-serif-tc">
                第一站 · 龍瑛宗文學館 · 北埔公學校日式宿舍
              </p>
              <h3 className="font-serif-tc text-2xl sm:text-[28px] font-bold tracking-wider text-[#FFFDF8] leading-snug text-balance">
                心靈叩問：你的靈魂屬於哪一種文學宿命？
              </h3>
              <p className="font-serif-tc text-xs sm:text-sm text-[#E9E2D2]/95 leading-relaxed">
                「走入黑瓦木造的日式書齋，在〈植有木瓜樹的小鎮〉與〈黃家〉的字裡行間，聽見夢想與現實的輕聲拉扯。」
              </p>
            </div>
            <span className="font-mono text-[11px] tracking-[0.16em] text-[#C8DAF0] whitespace-nowrap shrink-0">
              BEIPU LITERARY ARCHIVE · 1937
            </span>
          </div>
        </div>

        {/* 館舍書廊導覽與視圖切換條 */}
        <div className="px-5 sm:px-7 py-3 bg-[#F3EEE2] border-t border-[#3E352B]/18 flex flex-wrap items-center justify-between gap-x-5 gap-y-2 text-xs font-serif-tc">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[#4A4137]">
            <span className="font-bold tracking-[0.22em] text-[#1D4B8F]">
              文學館書案展間
            </span>
            <span aria-hidden="true" className="opacity-35">｜</span>
            <span className="tracking-wider">〈黃家〉五型人格書籤</span>
            <span aria-hidden="true" className="opacity-35 hidden sm:inline">·</span>
            <span className="tracking-wider hidden sm:inline">昭和原稿用紙手札</span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleRestartQuiz}
              aria-pressed={step === 'quiz'}
              className={`tactile-interactive px-3 py-1.5 text-xs font-serif-tc border cursor-pointer whitespace-nowrap inline-flex items-center gap-1.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4B8F] ${
                step === 'quiz'
                  ? 'bg-[#1D4B8F] text-[#FAF6EC] border-[#1D4B8F] font-bold shadow-xs'
                  : 'bg-[#FAF6EC] text-[#352E28] border-[#5A6762]/35 hover:border-[#1D4B8F] hover:bg-[#EDF2F7]'
              }`}
            >
              <Feather className="w-3 h-3" />
              原稿心靈叩問
            </button>
            <button
              type="button"
              onClick={() => handleOpenGallery()}
              aria-pressed={step === 'result'}
              className={`tactile-interactive px-3 py-1.5 text-xs font-serif-tc border cursor-pointer whitespace-nowrap inline-flex items-center gap-1.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4B8F] ${
                step === 'result'
                  ? 'bg-[#1D4B8F] text-[#FAF6EC] border-[#1D4B8F] font-bold shadow-xs'
                  : 'bg-[#FAF6EC] text-[#352E28] border-[#5A6762]/35 hover:border-[#1D4B8F] hover:bg-[#EDF2F7]'
              }`}
            >
              <BookOpen className="w-3 h-3" />
              〈黃家〉人物書籤閣
            </button>
          </div>
        </div>
      </header>

      {step === 'quiz' ? (
        /* 昭和四百字原稿用紙書案（文藝情境測驗） */
        <section className="max-w-3xl mx-auto">
          <div className="relative bg-[#F9F4E8] border border-[#5B4D3E]/35 shadow-[0_18px_38px_-16px_rgba(32,26,20,0.28)] overflow-hidden">
            {/* 頂部復古稿紙細格線紋飾（原稿用紙 20×20 視覺意象） */}
            <div
              aria-hidden="true"
              className="h-3.5 w-full border-b border-[#1D4B8F]/30 bg-[repeating-linear-gradient(90deg,transparent_0_23px,rgba(29,75,143,0.2)_23px_24px)]"
            />

            {/* 稿紙頁首：直書邊欄與章回進度 */}
            <div className="px-5 sm:px-9 pt-5 pb-4 border-b border-[#1D4B8F]/20 flex flex-wrap items-center justify-between gap-3 bg-[#F4EEE0]/70">
              <div className="flex items-center gap-2.5">
                <span className="inline-flex items-center justify-center w-6 h-6 border border-[#1D4B8F]/55 text-[#1D4B8F] font-serif-tc text-xs font-bold bg-[#FAF6EC]">
                  {CHINESE_NUMERALS[currentIdx] || currentIdx + 1}
                </span>
                <div>
                  <p className="font-serif-tc text-xs font-bold tracking-[0.22em] text-[#1D4B8F]">
                    龍瑛宗文房原稿・情境叩問
                  </p>
                  <p className="text-[11px] text-[#665B50] font-serif-tc">
                    五種截然不同的價值立場，請依直覺擇一落筆
                  </p>
                </div>
              </div>

              {/* 鋼筆墨點章回進度條 */}
              <div
                className="flex items-center gap-1.5"
                aria-label={`第 ${currentIdx + 1} 題，共 ${LITERARY_QUIZ_QUESTIONS.length} 題`}
              >
                {LITERARY_QUIZ_QUESTIONS.map((_, idx) => {
                  const active = idx === currentIdx;
                  const done = answers[idx] !== null && idx !== currentIdx;
                  return (
                    <span
                      key={idx}
                      className={`inline-flex items-center justify-center w-6 h-6 text-[11px] font-serif-tc border transition-colors ${
                        active
                          ? 'bg-[#1D4B8F] text-[#FAF6EC] border-[#1D4B8F] font-bold'
                          : done
                            ? 'bg-[#DDE5EE] text-[#1D4B8F] border-[#1D4B8F]/45 font-medium'
                            : 'bg-[#FAF6EC] text-[#8A7E70] border-[#5B4D3E]/25'
                      }`}
                    >
                      {CHINESE_NUMERALS[idx] || idx + 1}
                    </span>
                  );
                })}
              </div>
            </div>

            {/* 稿紙主內容區（附左側古籍線裝直書邊眉） */}
            <div className="grid grid-cols-1 sm:grid-cols-[44px_1fr]">
              {/* 左側宣紙裝幀中縫魚尾欄 */}
              <div
                aria-hidden="true"
                className="hidden sm:flex flex-col items-center justify-between py-6 border-r border-[#1D4B8F]/20 bg-[#F3ECE0]/60 text-[#1D4B8F]/65 font-serif-tc text-[11px] tracking-[0.3em] select-none"
              >
                <span style={{ writingMode: 'vertical-rl' }}>北埔文學手札</span>
                <span className="w-2.5 h-2.5 rotate-45 border border-[#1D4B8F]/45" />
                <span style={{ writingMode: 'vertical-rl' }}>
                  第{CHINESE_NUMERALS[currentIdx]}箋
                </span>
              </div>

              {/* 題目與五款鮮明人格立場選項 */}
              <div className="p-5 sm:p-8 space-y-5">
                <div className="space-y-2 pb-4 border-b border-[#5B4D3E]/18">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-mono text-[10px] tracking-[0.2em] text-[#7A6F62]">
                      MANUSCRIPT PROMPT · 0{currentIdx + 1} / 0{LITERARY_QUIZ_QUESTIONS.length}
                    </span>
                    <span className="font-serif-tc text-[11px] text-[#1C1B19] font-medium">
                      請點選最貼近你直覺的一項選擇
                    </span>
                  </div>
                  <h4 className="font-serif-tc text-xl sm:text-2xl font-bold text-[#1C1B19] leading-relaxed text-balance">
                    {currentQuestion.question}
                  </h4>
                  <p className="font-serif-tc text-xs sm:text-sm text-[#5C5248] leading-relaxed">
                    {currentQuestion.contextHint}
                  </p>
                </div>

                <div className="space-y-2.5" role="radiogroup" aria-label={currentQuestion.question}>
                  {currentQuestion.options.map((opt, i) => {
                    const optProfile = CHARACTER_PROFILES[opt.tendency];
                    const isJustPicked = pendingIdx === i;
                    const isPreviousPick =
                      pendingIdx === null && answers[currentIdx] === opt.tendency;
                    const isHighlighted = isJustPicked || isPreviousPick;

                    return (
                      <button
                        key={`${currentQuestion.id}-${opt.tendency}`}
                        type="button"
                        role="radio"
                        aria-checked={isHighlighted}
                        disabled={pendingIdx !== null && !isJustPicked}
                        onClick={() => handleSelectOption(opt, i)}
                        className={`tactile-interactive w-full text-left px-4 sm:px-5 py-3.5 border flex items-center justify-between gap-3.5 group cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1C1B19] ${
                          isHighlighted
                            ? 'border-[#1C1B19] bg-[#EFEBE2] shadow-[0_6px_16px_-10px_rgba(28,27,25,0.28)]'
                            : 'border-[#5A5045]/28 bg-[#FCF9F1] hover:bg-[#F3EFE6] hover:border-[#1C1B19]/65 shadow-[0_2px_6px_-4px_rgba(32,26,20,0.14)]'
                        }`}
                      >
                        <div className="flex items-start gap-3.5 min-w-0">
                          <span
                            className={`inline-flex items-center justify-center w-6 h-6 border font-serif-tc text-xs font-bold shrink-0 mt-0.5 transition-colors ${
                              isHighlighted
                                ? 'bg-[#1C1B19] border-[#1C1B19] text-[#FAF6EC]'
                                : 'bg-[#F4EFE4] border-[#1C1B19]/35 text-[#1C1B19] group-hover:bg-[#1C1B19] group-hover:border-[#1C1B19] group-hover:text-[#FAF6EC]'
                            }`}
                          >
                            {OPTION_PREFIX[i]}
                          </span>

                          <div className="space-y-1 min-w-0">
                            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                              <CharacterIcon
                                iconKey={optProfile.iconKey}
                                className="w-3.5 h-3.5 shrink-0 text-[#1C1B19]"
                              />
                              <span className="font-serif-tc text-sm sm:text-[15px] font-bold tracking-wide text-[#1C1B19]">
                                {opt.stanceTitle}
                              </span>
                              <span className="text-[11px] font-serif-tc text-[#6F655A]">
                                · {opt.archetypeCue}
                              </span>
                            </div>
                            <p className="font-serif-tc text-xs sm:text-sm text-[#1C1B19]/90 leading-relaxed">
                              {opt.label}
                            </p>
                          </div>
                        </div>

                        {isHighlighted ? (
                          <CheckCircle2
                            className="w-4 h-4 shrink-0 text-[#1C1B19]"
                            aria-hidden="true"
                          />
                        ) : (
                          <ArrowRight
                            className="w-4 h-4 text-[#7A7066] group-hover:text-[#1C1B19] group-hover:translate-x-1 transition-all shrink-0"
                            aria-hidden="true"
                          />
                        )}
                      </button>
                    );
                  })}
                </div>

                {/* 龍瑛宗文學館文房摘記卡 */}
                <div className="p-4 bg-[#F2ECE0] border border-[#5B4D3E]/20 flex items-start gap-3">
                  <Feather className="w-4 h-4 text-[#1C1B19] shrink-0 mt-0.5" />
                  <div className="space-y-1">
                    <p className="font-serif-tc text-[11px] font-bold tracking-[0.2em] text-[#1C1B19]">
                      {currentFootnote.tag}
                    </p>
                    <p className="font-serif-tc text-xs text-[#4C433A] leading-relaxed">
                      {currentFootnote.text}
                    </p>
                  </div>
                </div>

                <div className="pt-3 border-t border-[#5B4D3E]/18 flex flex-wrap items-center justify-between gap-3 text-xs text-[#665C52]">
                  <div className="flex items-center gap-3">
                    {currentIdx > 0 && (
                      <button
                        type="button"
                        onClick={handlePrevQuestion}
                        className="tactile-interactive inline-flex items-center gap-1.5 px-3 py-1.5 border border-[#5B4D3E]/35 bg-[#FAF6EC] hover:bg-[#EFE7D7] text-[#1C1B19] font-serif-tc font-bold cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1C1B19]"
                      >
                        <ArrowLeft className="w-3.5 h-3.5" />
                        回到上一題
                      </button>
                    )}
                    <span>本測驗為文學走讀互動體驗，非正式心理測驗。</span>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleOpenGallery('ruozhang')}
                    className="inline-flex items-center gap-1.5 text-[#1C1B19] hover:text-[#A34232] font-serif-tc font-bold cursor-pointer underline underline-offset-4"
                  >
                    <Users className="w-3.5 h-3.5" />
                    先走進〈黃家〉五款人物書籤閣
                  </button>
                </div>
              </div>
            </div>

            {/* 底部復古稿紙細格線紋飾 */}
            <div
              aria-hidden="true"
              className="h-3 w-full border-t border-[#1D4B8F]/25 bg-[repeating-linear-gradient(90deg,transparent_0_23px,rgba(29,75,143,0.18)_23px_24px)]"
            />
          </div>
        </section>
      ) : (
        /* 〈黃家〉五位人物典藏書籤閣與深度文本手札 */
        <div className="space-y-6">
          {/* 館藏人物書籤索引列（五型鮮明人格定位對照） */}
          <section className="xuan-paper border border-[#3E352B]/25 p-4 sm:p-5 bg-[#F6F1E5]">
            <div className="flex flex-wrap items-baseline justify-between gap-2 mb-3.5 pb-2.5 border-b border-[#3E352B]/15">
              <div>
                <p className="font-serif-tc text-[11px] font-bold tracking-[0.24em] text-[#1D4B8F]">
                  龍瑛宗〈黃家〉五型人格書籤典藏
                </p>
                <p className="text-xs text-[#5E544A] mt-0.5 font-serif-tc">
                  點選下方任一人物卡，比較五位角色的思考模式、核心價值與面對現實的抉擇
                </p>
              </div>
              {matchedId && (
                <span
                  className="font-serif-tc text-xs font-bold tracking-wider inline-flex items-center gap-1.5"
                  style={{ color: CHARACTER_PROFILES[matchedId].themeColor }}
                >
                  <CharacterIcon
                    iconKey={CHARACTER_PROFILES[matchedId].iconKey}
                    className="w-3.5 h-3.5"
                  />
                  你的測驗文學分身：{CHARACTER_PROFILES[matchedId].name}（{CHARACTER_PROFILES[matchedId].archetypeTitle}）
                </span>
              )}
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
              {CHARACTER_ORDER.map((cid) => {
                const item = CHARACTER_PROFILES[cid];
                const isSelected = viewingId === cid;
                const isMatched = matchedId === cid;
                return (
                  <button
                    key={cid}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => handleSwitchCard(cid)}
                    className={`tactile-interactive group relative p-2.5 sm:p-3 text-left sm:text-center border cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4B8F] ${
                      isSelected
                        ? 'shadow-[0_8px_18px_-10px_rgba(32,26,20,0.32)]'
                        : 'border-[#5B4D3E]/25 bg-[#F2ECE0]/85 hover:bg-[#FCF9F1] hover:border-[#3E352B]/55'
                    }`}
                    style={
                      isSelected
                        ? {
                            borderColor: item.themeColor,
                            backgroundColor: item.themeTint,
                          }
                        : undefined
                    }
                  >
                    <div className="flex sm:flex-col items-center gap-2.5 sm:gap-1.5">
                      <div
                        className="w-11 h-11 sm:w-14 sm:h-14 shrink-0 overflow-hidden border bg-[#DCE2DD]"
                        style={{
                          borderColor: isSelected
                            ? item.themeColor
                            : 'rgba(91, 77, 62, 0.3)',
                        }}
                      >
                        <InkImage
                          src={PORTRAIT_MAP[cid]}
                          alt={item.name}
                          className="w-full h-full object-cover object-top transition-transform duration-300 group-hover:scale-105"
                        />
                      </div>
                      <div className="min-w-0 sm:w-full">
                        <div className="flex items-center sm:justify-center gap-1">
                          <CharacterIcon
                            iconKey={item.iconKey}
                            className="w-3 h-3 shrink-0"
                            style={{ color: item.themeColor }}
                          />
                          <p className="font-serif-tc font-bold text-xs sm:text-sm text-[#222930] whitespace-nowrap">
                            {item.name}
                          </p>
                        </div>
                        <p
                          className="text-[11px] font-serif-tc font-bold truncate mt-0.5"
                          style={{ color: item.themeColor }}
                        >
                          {item.archetypeTitle}
                        </p>
                        <p className="text-[10px] font-serif-tc text-[#63594F] truncate mt-0.5">
                          {isMatched
                            ? '✓ 你的文學分身'
                            : isSelected
                              ? '目前檢視中'
                              : item.archetypeTagline}
                        </p>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* 左側：文藝藏書票風格可翻轉水墨人物角色卡 */}
            <div className="lg:col-span-5 flex flex-col items-center">
              <div className="w-full max-w-[344px] perspective-1000">
                <div
                  onClick={() => {
                    soundEngine.playCardFlip();
                    setIsFlipped((prev) => !prev);
                  }}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      soundEngine.playCardFlip();
                      setIsFlipped((prev) => !prev);
                    }
                  }}
                  aria-label={`點擊翻轉${profile.name}角色卡查看正反面`}
                  className={`relative w-full aspect-[3/4.45] transition-transform duration-700 preserve-3d cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4B8F] ${
                    isFlipped ? 'rotate-y-180' : ''
                  }`}
                >
                  {/* 角色卡正面：宣紙淡彩水墨人物藏書票 */}
                  <div className="absolute inset-0 backface-hidden bg-[#F6F1E5] border-2 border-[#4A4137]/50 shadow-[0_18px_36px_-14px_rgba(30,26,22,0.34)] p-3 flex flex-col">
                    <div
                      className="border flex-1 flex flex-col overflow-hidden bg-[#FCF9F1]"
                      style={{ borderColor: `${profile.themeColor}66` }}
                    >
                      <div
                        className="flex items-center justify-between px-3 py-2 border-b text-[11px] bg-[#F4EEE1]"
                        style={{ borderColor: `${profile.themeColor}33` }}
                      >
                        <span
                          className="font-serif-tc font-bold inline-flex items-center gap-1.5"
                          style={{ color: profile.themeColor }}
                        >
                          <CharacterIcon
                            iconKey={profile.iconKey}
                            className="w-3.5 h-3.5"
                          />
                          {profile.archetypeTitle}
                        </span>
                        <span className="font-serif-tc text-[#4C433A]">
                          〈黃家〉· {profile.relationLabel}
                        </span>
                      </div>

                      <div className="relative flex-1 overflow-hidden bg-[#DDE3DF]">
                        <InkImage
                          src={portraitSrc}
                          alt={`${profile.name} 淡彩水墨人物插畫`}
                          fallbackTitle={profile.name}
                          className="w-full h-full object-cover object-top"
                        />
                        <div className="absolute inset-x-0 bottom-0 h-36 bg-gradient-to-t from-[#161F28]/95 via-[#161F28]/52 to-transparent" />

                        {/* 右上角傳統朱印直排小章 */}
                        <div
                          className="absolute top-3 right-3 bg-[#FAF6EC]/94 border px-1.5 py-2 font-serif-tc text-xs font-bold leading-none tracking-[0.22em] shadow-sm"
                          style={{
                            writingMode: 'vertical-rl',
                            borderColor: profile.themeColor,
                            color: profile.themeColor,
                          }}
                        >
                          {profile.sealLabel}
                        </div>

                        <div className="absolute inset-x-0 bottom-0 p-4 text-[#FAF6EC] space-y-1.5">
                          <div className="flex items-end justify-between gap-2">
                            <div>
                              <p className="text-[11px] tracking-[0.2em] text-[#D7E2EC] font-serif-tc">
                                {isViewingMatched
                                  ? '你的專屬文學分身'
                                  : profile.archetypeTagline}
                              </p>
                              <h4 className="font-serif-tc text-3xl font-black tracking-[0.16em] mt-0.5">
                                {profile.name}
                              </h4>
                            </div>
                            <span className="font-serif-tc text-xs text-[#EFECE1] text-right leading-snug max-w-[148px]">
                              {profile.roleTag}
                            </span>
                          </div>
                          <p className="pt-1.5 border-t border-[#FAF6EC]/20 font-serif-tc text-[11px] tracking-[0.14em] text-[#E6DEC9]">
                            {profile.keywords.join(' · ')}
                          </p>
                        </div>
                      </div>

                      <div
                        className="px-3.5 py-2.5 bg-[#EFE9DC] border-t flex items-center justify-between text-[11px] text-[#4C433A] font-serif-tc"
                        style={{ borderColor: `${profile.themeColor}33` }}
                      >
                        <span>品味北埔・人格書籤</span>
                        <span
                          className="font-bold inline-flex items-center gap-1"
                          style={{ color: profile.themeColor }}
                        >
                          <RotateCw className="w-3 h-3" />
                          點擊翻面閱讀人物誌
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* 角色卡背面：昭和青黛書齋人物誌 */}
                  <div className="absolute inset-0 backface-hidden rotate-y-180 bg-[#1B2B3C] border-2 border-[#C7B084]/65 shadow-[0_18px_36px_-14px_rgba(20,28,38,0.45)] p-3 flex flex-col text-[#F6F1E6]">
                    <div className="border border-[#D5C097]/40 flex-1 p-5 flex flex-col justify-between bg-[#162332]">
                      <div>
                        <div className="flex items-center justify-between border-b border-[#D5C097]/30 pb-3">
                          <div>
                            <p className="text-[11px] tracking-[0.18em] text-[#D8BE8B] font-serif-tc inline-flex items-center gap-1.5">
                              <CharacterIcon
                                iconKey={profile.iconKey}
                                className="w-3.5 h-3.5"
                              />
                              {profile.archetypeTitle} · {profile.archetypeTagline}
                            </p>
                            <h4 className="font-serif-tc text-2xl font-bold tracking-[0.18em] mt-0.5 text-[#FFFDF8]">
                              {profile.name}
                            </h4>
                          </div>
                          <div
                            className="w-10 h-10 border flex items-center justify-center font-serif-tc font-bold text-[#FAF6EC]"
                            style={{
                              borderColor: '#D5C097',
                              backgroundColor: profile.themeColor,
                            }}
                          >
                            {profile.sealLabel.slice(0, 1)}
                          </div>
                        </div>

                        <p className="font-serif-tc text-xs sm:text-sm text-[#EDE8DC] leading-relaxed mt-3">
                          {profile.shortDesc}
                        </p>

                        <dl className="mt-3.5 space-y-2 text-xs font-serif-tc border-t border-[#D5C097]/25 pt-3">
                          <div>
                            <dt className="text-[#D8BE8B] tracking-[0.16em]">思考模式</dt>
                            <dd className="text-[#EFECE2] mt-0.5 leading-relaxed">
                              {profile.thinkingStyle}
                            </dd>
                          </div>
                          <div>
                            <dt className="text-[#D8BE8B] tracking-[0.16em]">核心價值</dt>
                            <dd className="text-[#EFECE2] mt-0.5 leading-relaxed">
                              {profile.coreValue}
                            </dd>
                          </div>
                          <div>
                            <dt className="text-[#D8BE8B] tracking-[0.16em]">行為傾向</dt>
                            <dd className="text-[#EFECE2] mt-0.5 leading-relaxed">
                              {profile.actionTendency}
                            </dd>
                          </div>
                        </dl>
                      </div>

                      <div className="pt-3 border-t border-[#D5C097]/25 flex items-center justify-between text-[11px] text-[#C4D4E5] font-serif-tc">
                        <span>品味北埔｜龍瑛宗文學館</span>
                        <span className="inline-flex items-center gap-1">
                          <RotateCw className="w-3 h-3" />
                          點擊翻回正面畫像
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  soundEngine.playCardFlip();
                  setIsFlipped((prev) => !prev);
                }}
                className="tactile-interactive mt-4 inline-flex items-center gap-2 px-4 py-2 text-xs font-serif-tc font-bold border border-[#1D4B8F]/40 bg-[#FAF6EC] text-[#1F2C38] hover:bg-[#EDF2F7] hover:border-[#1D4B8F] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4B8F]"
              >
                <RotateCw className="w-3.5 h-3.5 text-[#1D4B8F]" />
                {isFlipped ? '翻回正面人物畫像' : '翻轉書卡閱讀背面人格誌'}
              </button>
            </div>

            {/* 右側：龍瑛宗文學館・〈黃家〉人物原稿深度檔案與第一版套印台 */}
            <div className="lg:col-span-7 space-y-5">
              <div className="xuan-paper archive-frame bg-[#FAF6EC] border border-[#3E352B]/25 overflow-hidden">
                {/* 稿紙頁首細格紋 */}
                <div
                  aria-hidden="true"
                  className="h-2.5 w-full border-b border-[#1D4B8F]/25 bg-[repeating-linear-gradient(90deg,transparent_0_23px,rgba(29,75,143,0.18)_23px_24px)]"
                />

                <div className="p-6 space-y-5">
                  <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-[#3E352B]/15">
                    <div>
                      <p
                        className="text-[11px] tracking-[0.2em] font-serif-tc font-bold inline-flex items-center gap-1.5"
                        style={{ color: profile.themeColor }}
                      >
                        <CharacterIcon
                          iconKey={profile.iconKey}
                          className="w-3.5 h-3.5"
                        />
                        {isViewingMatched
                          ? `手稿揭曉 · 你的文學分身 · ${profile.archetypeTitle}`
                          : `人格定位 · ${profile.archetypeTitle}（${profile.archetypeTagline}）`}
                      </p>
                      <h4 className="font-serif-tc text-2xl font-bold text-[#222930] mt-1">
                        {profile.name}
                        <span className="text-base font-normal text-[#5E544A] ml-2">
                          （{profile.relationLabel}）
                        </span>
                      </h4>
                      <p className="font-serif-tc text-sm text-[#4A4137] font-medium mt-1">
                        {profile.roleTag}
                      </p>
                    </div>
                    <div className="text-right">
                      <span className="font-mono text-[10px] tracking-[0.18em] text-[#7A6F62] block">
                        ARCHETYPE · HUANG FAMILY
                      </span>
                      <span
                        className="font-serif-tc text-xs font-bold tracking-[0.14em] mt-1 inline-block"
                        style={{ color: profile.themeColor }}
                      >
                        {profile.keywords.join(' ／ ')}
                      </span>
                    </div>
                  </div>

                  {/* 人物引言摘錄 */}
                  <blockquote className="py-3 border-y border-[#5B4D3E]/18 font-serif-tc text-sm sm:text-base text-[#293138] leading-relaxed">
                    {profile.shortDesc}
                  </blockquote>

                  {/* 人格定位與行為傾向（類 MBTI 清晰維度對照） */}
                  <div className="space-y-2.5">
                    <p
                      className="text-xs font-serif-tc font-bold tracking-[0.22em]"
                      style={{ color: profile.themeColor }}
                    >
                      人格定位與行為傾向
                    </p>
                    <dl
                      className="border divide-y text-xs sm:text-sm font-serif-tc"
                      style={{
                        borderColor: `${profile.themeColor}38`,
                        backgroundColor: profile.themeTint,
                      }}
                    >
                      <div
                        className="px-4 py-3 flex flex-col sm:flex-row sm:items-baseline gap-1 sm:gap-4"
                        style={{ borderColor: `${profile.themeColor}24` }}
                      >
                        <dt
                          className="font-bold sm:w-20 shrink-0 tracking-wider"
                          style={{ color: profile.themeColor }}
                        >
                          思考模式
                        </dt>
                        <dd className="text-[#262E35] leading-relaxed flex-1">
                          {profile.thinkingStyle}
                        </dd>
                      </div>
                      <div
                        className="px-4 py-3 flex flex-col sm:flex-row sm:items-baseline gap-1 sm:gap-4"
                        style={{ borderColor: `${profile.themeColor}24` }}
                      >
                        <dt
                          className="font-bold sm:w-20 shrink-0 tracking-wider"
                          style={{ color: profile.themeColor }}
                        >
                          核心價值
                        </dt>
                        <dd className="text-[#262E35] leading-relaxed flex-1">
                          {profile.coreValue}
                        </dd>
                      </div>
                      <div
                        className="px-4 py-3 flex flex-col sm:flex-row sm:items-baseline gap-1 sm:gap-4"
                        style={{ borderColor: `${profile.themeColor}24` }}
                      >
                        <dt
                          className="font-bold sm:w-20 shrink-0 tracking-wider"
                          style={{ color: profile.themeColor }}
                        >
                          行為傾向
                        </dt>
                        <dd className="text-[#262E35] leading-relaxed flex-1">
                          {profile.actionTendency}
                        </dd>
                      </div>
                    </dl>
                  </div>

                  {/* 本次叩問五型傾向（僅在本次測驗有真實作答紀錄時顯示，可點擊切換檢視） */}
                  {answeredCount > 0 && (
                    <div className="space-y-2.5">
                      <div className="flex items-baseline justify-between gap-2">
                        <p className="text-xs font-serif-tc font-bold text-[#1D4B8F] tracking-[0.2em]">
                          本次叩問五型傾向分佈
                        </p>
                        <span className="text-[11px] font-serif-tc text-[#665C52]">
                          點選任一列可對照該人物檔案
                        </span>
                      </div>
                      <div className="space-y-1.5">
                        {CHARACTER_ORDER.map((cid) => {
                          const item = CHARACTER_PROFILES[cid];
                          const count = answerCounts[cid];
                          const pct = Math.round(
                            (count / LITERARY_QUIZ_QUESTIONS.length) * 100
                          );
                          const isCurrent = viewingId === cid;
                          return (
                            <button
                              key={`dist-${cid}`}
                              type="button"
                              onClick={() => handleSwitchCard(cid)}
                              className={`w-full px-3 py-2 border text-left transition-colors cursor-pointer flex items-center gap-3 ${
                                isCurrent
                                  ? 'bg-[#FCF9F1]'
                                  : 'bg-[#F4EFE3]/70 border-[#5B4D3E]/15 hover:bg-[#FCF9F1]'
                              }`}
                              style={
                                isCurrent
                                  ? { borderColor: item.themeColor }
                                  : undefined
                              }
                            >
                              <div className="flex items-center gap-1.5 w-32 sm:w-36 shrink-0">
                                <CharacterIcon
                                  iconKey={item.iconKey}
                                  className="w-3.5 h-3.5 shrink-0"
                                  style={{ color: item.themeColor }}
                                />
                                <span className="font-serif-tc text-xs font-bold text-[#222930]">
                                  {item.name}
                                </span>
                                <span className="text-[10px] font-serif-tc text-[#665C52] truncate">
                                  {item.archetypeTitle}
                                </span>
                              </div>
                              <div className="flex-1 h-1.5 bg-[#E4DDD0] overflow-hidden">
                                <div
                                  className="h-full transition-all duration-500"
                                  style={{
                                    width: `${pct}%`,
                                    backgroundColor: item.themeColor,
                                  }}
                                />
                              </div>
                              <span className="font-mono text-[11px] text-[#4C433A] tabular-nums w-10 text-right shrink-0">
                                {count} / {LITERARY_QUIZ_QUESTIONS.length}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* 人物性格與文本側寫 */}
                  <div className="space-y-3">
                    <p className="text-xs font-serif-tc font-bold text-[#1D4B8F] tracking-[0.22em]">
                      人物性格與文本側寫
                    </p>
                    <div className="space-y-3">
                      {profile.traitDetails.map((item, idx) => (
                        <div
                          key={item.title}
                          className="p-4 bg-[#F2ECE0] border border-[#5B4D3E]/18 flex items-start gap-3"
                        >
                          <span
                            className="font-serif-tc text-xs font-bold border bg-[#FAF6EC] w-6 h-6 flex items-center justify-center shrink-0 mt-0.5"
                            style={{
                              color: profile.themeColor,
                              borderColor: `${profile.themeColor}55`,
                            }}
                          >
                            {TRAIT_INDEX[idx] || idx + 1}
                          </span>
                          <div>
                            <p className="font-serif-tc font-bold text-sm text-[#222930]">
                              {item.title}
                            </p>
                            <p className="text-xs sm:text-sm text-[#4A423A] leading-relaxed mt-1">
                              {item.detail}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* 文學館實體走讀紀念小物說明 */}
                  <div className="pt-4 border-t border-[#5B4D3E]/18 text-xs text-[#595047] leading-relaxed space-y-1.5 font-serif-tc">
                    <p>
                      <strong className="text-[#1D4B8F]">現場典藏小物：</strong>
                      〈黃家〉限量人物角色卡（{profile.name}款 · {profile.archetypeTitle}）—— 實際走讀時於龍瑛宗文學館完成任務即可領取實體書卡。
                    </p>
                    <p className="text-[#6E645A]">
                      {profile.literaryNote}（本測驗僅為文學活動互動體驗，非正式心理測驗。）
                    </p>
                  </div>
                </div>
              </div>

              {/* 關卡完成蓋章區：第一版「青磁色」龍瑛宗文學館套色印版 */}
              <div className="xuan-paper-warm border border-[#1F5B78]/28 bg-[#F4EFE3] p-5 flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  <SealStamp
                    stationId={1}
                    char="文"
                    label="第一版・文學館"
                    unlocked={isCompleted}
                    justStamped={justStamped}
                    size="sm"
                  />
                  <div>
                    <p className="font-serif-tc font-bold text-[#222930] text-sm">
                      {isCompleted
                        ? '已套印第一版：青磁色'
                        : canStamp
                          ? '套印「龍瑛宗文學館」第一色版'
                          : '先完成原稿心靈叩問即可蓋章'}
                    </p>
                    <p className="text-xs text-[#5A5046] mt-0.5 leading-relaxed">
                      {isCompleted
                        ? '角色卡已收入手札，龍瑛宗文學館與木瓜樹印版已疊入北埔套色畫布。'
                        : canStamp
                          ? '已揭曉專屬〈黃家〉文學分身，立即落印「青磁色」龍瑛宗文學館套印色版！'
                          : '目前為自由翻閱書籤閣；請點擊「開始叩問」完成四題文學測驗，即可解鎖蓋章並前往下一關。'}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2.5 shrink-0">
                  <button
                    type="button"
                    onClick={handleRestartQuiz}
                    className="tactile-interactive inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-serif-tc font-bold border border-[#5B4D3E]/40 text-[#2C2620] bg-[#FAF6EC] hover:bg-[#EAE3D4] cursor-pointer whitespace-nowrap"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    {matchedId ? '重新叩問' : '開始叩問'}
                  </button>
                  <button
                    type="button"
                    disabled={!canStamp}
                    onClick={handleFinishStation}
                    className={`inline-flex items-center gap-1.5 px-5 py-2.5 text-sm font-serif-tc font-bold whitespace-nowrap shadow-sm ${
                      canStamp
                        ? 'tactile-interactive bg-[#1D4B8F] text-[#FAF6EC] hover:bg-[#163A70] cursor-pointer'
                        : 'bg-[#D8D1C2] text-[#786A5B] border border-[#5B4D3E]/25 cursor-not-allowed'
                    }`}
                  >
                    {canStamp ? (
                      <>
                        <CheckCircle2 className="w-4 h-4" />
                        {isCompleted ? '已套印・返回地圖' : '蓋下套印並完成此關'}
                      </>
                    ) : (
                      <>
                        <Lock className="w-4 h-4" />
                        請先完成原稿叩問
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
