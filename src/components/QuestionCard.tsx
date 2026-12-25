import React, { useState } from 'react';
import {
  Bookmark,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Eye,
  EyeOff,
  HelpCircle,
  Image as ImageIcon,
  Lightbulb,
  PenTool,
  StickyNote,
} from 'lucide-react';
import type { QuestionData, QuestionStatus } from '../types';
import { getText } from '../i18n';
import { useProgressStore } from '../store/useProgressStore';
import { MathText } from './MathText';
import { QuestionWhiteboard } from './QuestionWhiteboard';

interface QuestionCardProps {
  question: QuestionData;
  indexLabel?: string;
  skillTitle?: string;
  hideSkillBadge?: boolean;
  hasSavedBoard?: boolean;
  whiteboardOpen?: boolean;
  onToggleWhiteboard?: () => void;
  onRevealSkill?: () => void;
  onOpenSkill?: (skillId: string) => void;
}

export const QuestionCard: React.FC<QuestionCardProps> = ({
  question,
  indexLabel,
  skillTitle,
  hideSkillBadge = false,
  hasSavedBoard = false,
  whiteboardOpen,
  onToggleWhiteboard,
  onOpenSkill,
}) => {
  const { state, setQuestionStatus, toggleBookmark, setQuestionNote } = useProgressStore();
  const t = getText(state.settings.lang);
  const wb = t.whiteboard;

  const prog = state.questionProgress[question.id];
  const status: QuestionStatus = prog?.status ?? 'unseen';
  const bookmarked = prog?.bookmarked ?? false;
  const noteText = prog?.note ?? '';

  const totalSteps = question.steps.length;
  const [revealedCount, setRevealedCount] = useState(0);
  const [showFigure, setShowFigure] = useState(false);
  const [selectedMcq, setSelectedMcq] = useState<string | null>(null);
  const [showNoteBox, setShowNoteBox] = useState(false);
  const [localBoardOpen, setLocalBoardOpen] = useState(false);
  const [skillExposed, setSkillExposed] = useState(!hideSkillBadge);

  const isBoardOpen = whiteboardOpen !== undefined ? whiteboardOpen : localBoardOpen;
  const handleToggleBoard = onToggleWhiteboard ?? (() => setLocalBoardOpen((v) => !v));

  const allShown = revealedCount >= totalSteps;

  const statusBadgeClass =
    status === 'mastered'
      ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
      : status === 'review'
        ? 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300'
        : status === 'hard'
          ? 'bg-rose-100 text-rose-800 dark:bg-rose-950/60 dark:text-rose-300'
          : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400';

  const statusLabel =
    status === 'mastered'
      ? t.study.rateMastered
      : status === 'review'
        ? t.study.rateReview
        : status === 'hard'
          ? t.study.rateHard
          : '-';

  return (
    <article
      id={`q-${question.id}`}
      className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition dark:border-slate-800 dark:bg-slate-900 sm:p-5"
    >
      {/* Card Header */}
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5 text-xs">
          {indexLabel && (
            <span className="rounded-md bg-teal-800 px-2 py-0.5 font-bold text-white">
              {indexLabel}
            </span>
          )}
          <span
            dir="ltr"
            className="math-ltr rounded-md border border-slate-200 bg-slate-100 px-2 py-0.5 font-mono font-bold text-slate-800 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
          >
            {question.booklet}
          </span>
          <span
            dir="ltr"
            className={`math-ltr rounded-md px-2 py-0.5 font-mono font-semibold ${
              question.isRecentFinal
                ? 'bg-rose-100 text-rose-800 dark:bg-rose-950/60 dark:text-rose-300'
                : question.isFinal
                  ? 'bg-purple-100 text-purple-800 dark:bg-purple-950/60 dark:text-purple-300'
                  : 'bg-sky-50 text-sky-800 dark:bg-sky-950/50 dark:text-sky-300'
            }`}
          >
            {question.exam}
          </span>
          {status !== 'unseen' && (
            <span className={`rounded-md px-2 py-0.5 font-semibold ${statusBadgeClass}`}>
              {statusLabel}
            </span>
          )}
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            data-wb-toggle={question.id}
            onClick={handleToggleBoard}
            title={wb.toggle}
            className={`inline-flex items-center gap-1 rounded-lg border px-2 py-1 text-xs font-semibold transition ${
              isBoardOpen
                ? 'border-teal-700 bg-teal-50 text-teal-800 dark:border-teal-500 dark:bg-teal-950/40 dark:text-teal-300'
                : 'border-slate-200 text-slate-600 hover:border-teal-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800'
            }`}
          >
            <PenTool className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">{wb.toggle}</span>
            {hasSavedBoard && (
              <span
                data-wb-saved-dot={question.id}
                title={wb.savedBadge}
                className="h-1.5 w-1.5 rounded-full bg-emerald-500"
              />
            )}
          </button>
          <button
            type="button"
            onClick={() => setShowNoteBox((v) => !v)}
            title={t.study.addNote}
            className={`rounded-lg border p-1.5 text-xs transition ${
              noteText.trim()
                ? 'border-amber-300 bg-amber-50 text-amber-700 dark:border-amber-700 dark:bg-amber-950/40 dark:text-amber-300'
                : 'border-slate-200 text-slate-500 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-400 dark:hover:bg-slate-800'
            }`}
          >
            <StickyNote className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => toggleBookmark(question.id)}
            title={t.study.filters.bookmarked}
            aria-label="Bookmark"
            className={`rounded-lg border p-1.5 text-xs transition ${
              bookmarked
                ? 'border-amber-400 bg-amber-100 text-amber-700 dark:border-amber-600 dark:bg-amber-950/60 dark:text-amber-300'
                : 'border-slate-200 text-slate-500 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-400 dark:hover:bg-slate-800'
            }`}
          >
            <Bookmark className={`h-4 w-4 ${bookmarked ? 'fill-current' : ''}`} />
          </button>
        </div>
      </div>

      {/* Blind-drill Skill Reveal Row */}
      {hideSkillBadge && (
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-dashed border-slate-300 bg-slate-50 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800/60">
          {!skillExposed ? (
            <>
              <span className="flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
                <HelpCircle className="h-4 w-4 text-teal-700 dark:text-teal-400" />
                {t.exams.hiddenSkill}
              </span>
              <button
                type="button"
                onClick={() => setSkillExposed(true)}
                className="rounded-lg bg-teal-800 px-2.5 py-1 font-semibold text-white hover:bg-teal-900"
              >
                {t.exams.revealSkill}
              </button>
            </>
          ) : (
            <div className="flex w-full items-center justify-between gap-2">
              <div dir="ltr" className="math-ltr font-semibold text-teal-900 dark:text-teal-300">
                Skill {question.skillId}: <MathText text={skillTitle ?? ''} />
              </div>
              {onOpenSkill && (
                <button
                  type="button"
                  onClick={() => onOpenSkill(question.skillId)}
                  className="shrink-0 text-teal-700 underline dark:text-teal-400"
                >
                  {t.plan.openSkill}
                </button>
              )}
            </div>
          )}
        </div>
      )}

      {/* Problem Statement (LTR isolated math/English) */}
      <div className="rounded-xl bg-slate-50/80 p-3.5 dark:bg-slate-800/50">
        {question.mcq ? (
          <div className="space-y-3">
            <MathText text={question.mcq.stem} block className="text-[1.03rem] font-medium text-slate-900 dark:text-slate-100" />
            <div dir="ltr" className="math-ltr grid grid-cols-1 gap-2 sm:grid-cols-2">
              {question.mcq.options.map((opt) => {
                const isPicked = selectedMcq === opt.key;
                const isRight = opt.key === question.mcq!.correct;
                let cls =
                  'border-slate-200 bg-white hover:border-teal-500 dark:border-slate-700 dark:bg-slate-900';
                if (selectedMcq !== null) {
                  if (isRight) {
                    cls =
                      'border-emerald-500 bg-emerald-50 dark:border-emerald-600 dark:bg-emerald-950/50';
                  } else if (isPicked) {
                    cls = 'border-rose-500 bg-rose-50 dark:border-rose-600 dark:bg-rose-950/50';
                  }
                }
                return (
                  <button
                    key={opt.key}
                    type="button"
                    onClick={() => setSelectedMcq(opt.key)}
                    className={`flex items-center gap-2 rounded-xl border px-3 py-2 text-left text-sm transition ${cls}`}
                  >
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-slate-100 font-mono text-xs font-bold text-slate-800 dark:bg-slate-800 dark:text-slate-200">
                      {opt.key}
                    </span>
                    <MathText text={opt.text} />
                  </button>
                );
              })}
            </div>
            {selectedMcq !== null && (
              <div
                className={`rounded-lg px-3 py-2 text-xs font-semibold ${
                  selectedMcq === question.mcq.correct
                    ? 'bg-emerald-100 text-emerald-900 dark:bg-emerald-950/60 dark:text-emerald-300'
                    : 'bg-rose-100 text-rose-900 dark:bg-rose-950/60 dark:text-rose-300'
                }`}
              >
                {selectedMcq === question.mcq.correct ? t.study.checkMcqCorrect : t.study.checkMcqWrong}
              </div>
            )}
          </div>
        ) : (
          <MathText text={question.problem} block className="text-[1.03rem] font-medium text-slate-900 dark:text-slate-100" />
        )}
      </div>

      {/* Optional Figure Sketch */}
      {question.figure && (
        <div className="mt-3">
          <button
            type="button"
            onClick={() => setShowFigure((v) => !v)}
            className="flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-teal-800 hover:bg-teal-50 dark:border-slate-700 dark:bg-slate-800 dark:text-teal-300"
          >
            <ImageIcon className="h-4 w-4" />
            <span>{showFigure ? t.study.hideFigure : t.study.showFigure}</span>
            {showFigure ? <ChevronDown className="h-3.5 w-3.5" /> : <ChevronRight className="h-3.5 w-3.5" />}
          </button>
          {showFigure && (
            <div className="mt-2 flex justify-center rounded-xl border border-slate-200 bg-white p-3 dark:border-slate-700">
              <img
                src={`${import.meta.env.BASE_URL}figures/${question.figure}`}
                alt={`Figure for ${question.booklet}`}
                className="max-h-72 w-auto rounded object-contain"
                loading="lazy"
              />
            </div>
          )}
        </div>
      )}

      {/* Per-Question Interactive Whiteboard */}
      {isBoardOpen && (
        <div className="mt-3">
          <QuestionWhiteboard
            questionId={question.id}
            lang={state.settings.lang}
            theme={state.settings.theme}
            titleLabel={`${question.booklet} (${question.exam})`}
            promptPreview={
              <div dir="ltr" className="math-ltr space-y-2">
                {question.mcq ? (
                  <>
                    <MathText text={question.mcq.stem} block className="text-xs font-medium" />
                    <div className="grid grid-cols-1 gap-1 sm:grid-cols-2">
                      {question.mcq.options.map((opt) => (
                        <div
                          key={opt.key}
                          className="flex items-center gap-1.5 rounded border border-slate-200 bg-slate-50 px-2 py-1 text-[11px] dark:border-slate-700 dark:bg-slate-800/60"
                        >
                          <span className="font-mono font-bold text-slate-700 dark:text-slate-300">
                            {opt.key})
                          </span>
                          <MathText text={opt.text} />
                        </div>
                      ))}
                    </div>
                  </>
                ) : (
                  <MathText text={question.problem} block className="text-xs font-medium" />
                )}
                {question.figure && (
                  <img
                    src={`${import.meta.env.BASE_URL}figures/${question.figure}`}
                    alt={`Figure for ${question.booklet}`}
                    className="max-h-28 w-auto rounded border border-slate-200 bg-white p-1 object-contain"
                  />
                )}
              </div>
            }
            defaultHeight={360}
            onClose={handleToggleBoard}
          />
        </div>
      )}

      {/* Progressive Reveal Controls */}
      <div className="mt-3.5 flex flex-wrap items-center gap-2">
        {revealedCount === 0 && totalSteps > 0 && (
          <button
            type="button"
            onClick={() => setRevealedCount(1)}
            className="flex items-center gap-1.5 rounded-xl border border-amber-300 bg-amber-50 px-3 py-1.5 text-xs font-bold text-amber-900 hover:bg-amber-100 dark:border-amber-700 dark:bg-amber-950/40 dark:text-amber-200"
          >
            <Lightbulb className="h-3.5 w-3.5" />
            <span>{t.study.hintBtn}</span>
          </button>
        )}

        {revealedCount > 0 && revealedCount < totalSteps && (
          <button
            type="button"
            onClick={() => setRevealedCount((c) => Math.min(totalSteps, c + 1))}
            className="flex items-center gap-1.5 rounded-xl bg-teal-800 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-teal-900"
          >
            <span>
              {t.study.nextStepBtn} ({revealedCount + 1}/{totalSteps})
            </span>
          </button>
        )}

        {!allShown ? (
          <button
            type="button"
            onClick={() => setRevealedCount(totalSteps)}
            className="flex items-center gap-1.5 rounded-xl border border-teal-700 px-3 py-1.5 text-xs font-bold text-teal-800 hover:bg-teal-50 dark:border-teal-500 dark:text-teal-300 dark:hover:bg-teal-950/40"
          >
            <Eye className="h-3.5 w-3.5" />
            <span>{t.study.showAllBtn}</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={() => setRevealedCount(0)}
            className="flex items-center gap-1.5 rounded-xl border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            <EyeOff className="h-3.5 w-3.5" />
            <span>{t.study.hideSolBtn}</span>
          </button>
        )}
      </div>

      {/* Line-by-line Solution Steps */}
      {revealedCount > 0 && (
        <div className="mt-4 space-y-2.5 border-t border-slate-200 pt-3.5 dark:border-slate-800">
          {question.steps.slice(0, revealedCount).map((stepLines, sIdx) => {
            const renderStepChunk = (line: string, isSub: boolean, key: number) => {
              const trimmed = line.trim();
              const pureMathMatch = trimmed.match(/^\$([^$]+)\$(\.?)$/);
              if (pureMathMatch) {
                const tex = pureMathMatch[1];
                const trailingDot = pureMathMatch[2];
                return (
                  <div
                    key={key}
                    className={`katex-display-left overflow-x-auto ${
                      isSub ? 'border-l-2 border-teal-500/60 pl-3' : ''
                    }`}
                  >
                    <MathText text={`$$${tex}${trailingDot ? '\\,.' : ''}$$`} />
                  </div>
                );
              }
              // Separate trailing long equation after ':' onto a crisp display-math row
              const proseEqMatch = !isSub ? trimmed.match(/^(.*?:)\s*\$([^$]{14,})\$(\.?)$/) : null;
              if (proseEqMatch && /[=\\]|frac|int|lim|sum/.test(proseEqMatch[2])) {
                const [, prose, tex, dot] = proseEqMatch;
                return (
                  <div key={key} className="space-y-1">
                    <div className="text-[0.96rem] leading-[1.8] text-slate-800 dark:text-slate-200">
                      <MathText text={prose} />
                    </div>
                    <div className="katex-display-left overflow-x-auto pl-1">
                      <MathText text={`$$${tex}${dot ? '\\,.' : ''}$$`} />
                    </div>
                  </div>
                );
              }
              return (
                <div
                  key={key}
                  className={
                    isSub
                      ? 'border-l-2 border-teal-500/60 pl-3 text-[0.96rem] leading-[1.85] text-slate-900 dark:text-slate-100'
                      : 'text-[0.96rem] leading-[1.85] text-slate-800 dark:text-slate-200'
                  }
                >
                  <MathText text={line} />
                </div>
              );
            };

            return (
              <div
                key={sIdx}
                dir="ltr"
                className="math-ltr rounded-xl border border-slate-200/80 bg-slate-50/70 px-3.5 py-2.5 dark:border-slate-800 dark:bg-slate-800/40"
              >
                <div className="flex items-start gap-2.5">
                  <span className="mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-teal-800 text-[11px] font-bold text-white">
                    {sIdx + 1}
                  </span>
                  <div className="min-w-0 flex-1 space-y-1.5 overflow-x-auto">
                    {stepLines.map((ln, lIdx) => renderStepChunk(ln, lIdx > 0, lIdx))}
                  </div>
                </div>
              </div>
            );
          })}

          {allShown && (
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-emerald-300 bg-emerald-50 px-4 py-2.5 dark:border-emerald-800 dark:bg-emerald-950/40">
              <span className="flex items-center gap-1.5 text-xs font-bold text-emerald-900 dark:text-emerald-300">
                <CheckCircle2 className="h-4 w-4" />
                {t.study.finalAnswer}:
              </span>
              <MathText
                text={question.answer}
                block
                className="font-semibold text-emerald-950 dark:text-emerald-200"
              />
            </div>
          )}
        </div>
      )}

      {/* Personal Note Input */}
      {showNoteBox && (
        <div className="mt-3">
          <textarea
            value={noteText}
            onChange={(e) => setQuestionNote(question.id, e.target.value)}
            placeholder={t.study.notePlaceholder}
            rows={2}
            className="w-full rounded-xl border border-amber-300 bg-amber-50/50 p-2.5 text-xs outline-none focus:border-amber-500 dark:border-amber-800 dark:bg-amber-950/20 dark:text-slate-200"
          />
        </div>
      )}

      {/* Self-Rating Bar */}
      <div className="mt-3.5 flex flex-wrap items-center gap-1.5 border-t border-slate-100 pt-3 dark:border-slate-800/80">
        {(
          [
            ['mastered', t.study.rateMastered, 'border-emerald-500 bg-emerald-600 text-white'],
            ['review', t.study.rateReview, 'border-amber-500 bg-amber-500 text-white'],
            ['hard', t.study.rateHard, 'border-rose-500 bg-rose-600 text-white'],
          ] as const
        ).map(([val, lbl, activeCls]) => (
          <button
            key={val}
            type="button"
            onClick={() => setQuestionStatus(question.id, status === val ? 'unseen' : val)}
            className={`rounded-lg border px-2.5 py-1 text-xs font-semibold transition ${
              status === val
                ? activeCls
                : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
            }`}
          >
            {lbl}
          </button>
        ))}
        {status !== 'unseen' && (
          <button
            type="button"
            onClick={() => setQuestionStatus(question.id, 'unseen')}
            className="ms-auto text-[11px] text-slate-400 hover:text-slate-600 underline"
          >
            {t.study.rateUnseen}
          </button>
        )}
      </div>
    </article>
  );
};
