import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Award,
  BookOpenCheck,
  CheckCircle2,
  Compass,
  GitBranch,
  HelpCircle,
  Lightbulb,
  Link2,
  Play,
  PlayCircle,
  RotateCcw,
  Sparkles,
  Table2,
  X,
  XCircle,
  Zap,
} from 'lucide-react';
import type { MathDataset, SkillData } from '../types';
import { getText } from '../i18n';
import { useProgressStore } from '../store/useProgressStore';
import { DisplayFormula, MathText } from '../components/MathText';
import { IntegrationTreeGraph } from '../components/IntegrationTreeGraph';
import { trackEvent } from '../utils/analytics';
import {
  GUIDED_STEPS,
  LOOKALIKE_GROUPS,
  TREE_NODE_MAP,
  TREE_QUIZ_QUESTIONS,
  type BilingualText,
  type QuizCategory,
  type TreeAccent,
  type TreeNode,
  type TreeQuizQuestion,
} from '../data/integrationTree';

interface IntegrationTreePageProps {
  dataset: MathDataset;
  onOpenSkill: (skillId: string) => void;
  onPlayVideo?: (skill: SkillData) => void;
}

function collectNodeSkillIds(node: TreeNode): string[] {
  if (node.skillIds.length > 0) return node.skillIds;
  const set = new Set<string>();
  const walk = (cur: TreeNode) => {
    for (const sid of cur.skillIds) set.add(sid);
    for (const ch of cur.children ?? []) walk(ch);
  };
  walk(node);
  return Array.from(set);
}

type TreeSubTab = 'tree' | 'finder' | 'quiz';

const ACCENT_MAP: Record<
  TreeAccent,
  {
    badge: string;
    border: string;
    softBg: string;
    pill: string;
    connector: string;
  }
> = {
  teal: {
    badge: 'bg-teal-800 text-white',
    border: 'border-teal-300 dark:border-teal-800/70',
    softBg: 'bg-teal-50/70 dark:bg-teal-950/30',
    pill: 'border-teal-300 bg-teal-50 text-teal-900 hover:bg-teal-100 dark:border-teal-800 dark:bg-teal-950/50 dark:text-teal-200',
    connector: 'border-teal-300 dark:border-teal-800',
  },
  sky: {
    badge: 'bg-sky-700 text-white',
    border: 'border-sky-300 dark:border-sky-800/70',
    softBg: 'bg-sky-50/70 dark:bg-sky-950/30',
    pill: 'border-sky-300 bg-sky-50 text-sky-900 hover:bg-sky-100 dark:border-sky-800 dark:bg-sky-950/50 dark:text-sky-200',
    connector: 'border-sky-300 dark:border-sky-800',
  },
  indigo: {
    badge: 'bg-indigo-700 text-white',
    border: 'border-indigo-300 dark:border-indigo-800/70',
    softBg: 'bg-indigo-50/70 dark:bg-indigo-950/30',
    pill: 'border-indigo-300 bg-indigo-50 text-indigo-900 hover:bg-indigo-100 dark:border-indigo-800 dark:bg-indigo-950/50 dark:text-indigo-200',
    connector: 'border-indigo-300 dark:border-indigo-800',
  },
  violet: {
    badge: 'bg-violet-700 text-white',
    border: 'border-violet-300 dark:border-violet-800/70',
    softBg: 'bg-violet-50/70 dark:bg-violet-950/30',
    pill: 'border-violet-300 bg-violet-50 text-violet-900 hover:bg-violet-100 dark:border-violet-800 dark:bg-violet-950/50 dark:text-violet-200',
    connector: 'border-violet-300 dark:border-violet-800',
  },
  amber: {
    badge: 'bg-amber-700 text-white',
    border: 'border-amber-300 dark:border-amber-800/70',
    softBg: 'bg-amber-50/70 dark:bg-amber-950/30',
    pill: 'border-amber-300 bg-amber-50 text-amber-900 hover:bg-amber-100 dark:border-amber-800 dark:bg-amber-950/50 dark:text-amber-200',
    connector: 'border-amber-300 dark:border-amber-800',
  },
  rose: {
    badge: 'bg-rose-700 text-white',
    border: 'border-rose-300 dark:border-rose-800/70',
    softBg: 'bg-rose-50/70 dark:bg-rose-950/30',
    pill: 'border-rose-300 bg-rose-50 text-rose-900 hover:bg-rose-100 dark:border-rose-800 dark:bg-rose-950/50 dark:text-rose-200',
    connector: 'border-rose-300 dark:border-rose-800',
  },
  emerald: {
    badge: 'bg-emerald-700 text-white',
    border: 'border-emerald-300 dark:border-emerald-800/70',
    softBg: 'bg-emerald-50/70 dark:bg-emerald-950/30',
    pill: 'border-emerald-300 bg-emerald-50 text-emerald-900 hover:bg-emerald-100 dark:border-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-200',
    connector: 'border-emerald-300 dark:border-emerald-800',
  },
  slate: {
    badge: 'bg-slate-700 text-white',
    border: 'border-slate-300 dark:border-slate-700',
    softBg: 'bg-slate-100/70 dark:bg-slate-800/40',
    pill: 'border-slate-300 bg-slate-100 text-slate-800 hover:bg-slate-200 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200',
    connector: 'border-slate-300 dark:border-slate-700',
  },
};

function shufflePick<T>(items: T[], count: number): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr.slice(0, count);
}

export const IntegrationTreePage: React.FC<IntegrationTreePageProps> = ({
  dataset,
  onOpenSkill,
  onPlayVideo,
}) => {
  const { state } = useProgressStore();
  const lang = state.settings.lang;
  const t = getText(lang);
  const tr = t.tree;
  const isRtl = lang === 'ar';
  const ForwardArrow = isRtl ? ArrowLeft : ArrowRight;
  const BackArrow = isRtl ? ArrowRight : ArrowLeft;

  const pickText = (b: BilingualText) => (lang === 'en' ? b.en : b.ar);

  const skillById = useMemo(() => {
    const map = new Map<string, SkillData>();
    for (const sk of dataset.skills) {
      map.set(sk.id, sk);
    }
    return map;
  }, [dataset.skills]);

  const [subTab, setSubTab] = useState<TreeSubTab>('tree');

  // ---------- MODE 1: INTERACTIVE TREE GRAPH STATE ----------
  const [showLookalikes, setShowLookalikes] = useState(false);
  const [focusRequest, setFocusRequest] = useState<{ nodeId: string; nonce: number } | null>(null);

  const jumpToTreeNode = (nodeId: string) => {
    setSubTab('tree');
    setFocusRequest({ nodeId, nonce: Date.now() });
    window.setTimeout(() => {
      document.getElementById('tree-canvas-section')?.scrollIntoView({
        behavior: 'smooth',
        block: 'nearest',
      });
    }, 60);
  };

  // ---------- MODE 2: GUIDED FINDER STATE ----------
  const [finderStepId, setFinderStepId] = useState<string>('start');
  const [finderHistory, setFinderHistory] = useState<
    { stepId: string; chosenLabel: BilingualText }[]
  >([]);
  const [finderResultId, setFinderResultId] = useState<string | null>(null);

  const currentFinderStep = GUIDED_STEPS[finderStepId] ?? GUIDED_STEPS.start;

  const handleChooseFinderOption = (opt: (typeof currentFinderStep.options)[number]) => {
    setFinderHistory((prev) => [...prev, { stepId: finderStepId, chosenLabel: opt.label }]);
    if (opt.resultNodeId) {
      setFinderResultId(opt.resultNodeId);
    } else if (opt.nextStepId) {
      setFinderStepId(opt.nextStepId);
    }
  };

  const handleFinderBack = () => {
    if (finderResultId) {
      setFinderResultId(null);
      const last = finderHistory[finderHistory.length - 1];
      if (last) {
        setFinderStepId(last.stepId);
        setFinderHistory((prev) => prev.slice(0, -1));
      }
      return;
    }
    if (finderHistory.length === 0) return;
    const prevItem = finderHistory[finderHistory.length - 1];
    setFinderStepId(prevItem.stepId);
    setFinderHistory((prev) => prev.slice(0, -1));
  };

  const handleFinderRestart = () => {
    setFinderStepId('start');
    setFinderHistory([]);
    setFinderResultId(null);
  };

  // ---------- MODE 3: QUIZ STATE ----------
  const [quizCategory, setQuizCategory] = useState<QuizCategory>('all');
  const [quizHighYieldOnly, setQuizHighYieldOnly] = useState<boolean>(false);
  const [quizCountChoice, setQuizCountChoice] = useState<5 | 10 | 15 | 0>(10);
  const [quizSession, setQuizSession] = useState<{
    questions: TreeQuizQuestion[];
    index: number;
    answers: Record<string, 'a' | 'b' | 'c' | 'd'>;
    hintVisible: boolean;
    streak: number;
    bestStreak: number;
    finished: boolean;
  } | null>(null);

  const quizBasePool = useMemo(() => {
    if (!quizHighYieldOnly) return TREE_QUIZ_QUESTIONS;
    return TREE_QUIZ_QUESTIONS.filter(
      (q) => (skillById.get(q.skillId)?.finalCount ?? 0) >= 2,
    );
  }, [quizHighYieldOnly, skillById]);

  const quizCategoryCounts = useMemo(() => {
    const counts: Record<QuizCategory, number> = {
      all: quizBasePool.length,
      lookalikes: 0,
      standard_usub: 0,
      ibp: 0,
      trig: 0,
      partial_misc: 0,
      improper_def: 0,
    };
    for (const q of quizBasePool) {
      counts[q.category]++;
    }
    return counts;
  }, [quizBasePool]);

  const startQuiz = (customQuestions?: TreeQuizQuestion[]) => {
    const pool =
      customQuestions && customQuestions.length > 0
        ? customQuestions
        : quizCategory === 'all'
          ? quizBasePool
          : quizBasePool.filter((q) => q.category === quizCategory);
    const targetLen =
      customQuestions && customQuestions.length > 0
        ? customQuestions.length
        : quizCountChoice === 0
          ? pool.length
          : Math.min(quizCountChoice, pool.length);
    const picked = shufflePick(pool, targetLen);
    setQuizSession({
      questions: picked,
      index: 0,
      answers: {},
      hintVisible: false,
      streak: 0,
      bestStreak: 0,
      finished: false,
    });
  };

  const handleSelectQuizChoice = (choiceId: 'a' | 'b' | 'c' | 'd') => {
    if (!quizSession || quizSession.finished) return;
    const q = quizSession.questions[quizSession.index];
    if (quizSession.answers[q.id]) return;

    const isRight = choiceId === q.correctId;
    const nextStreak = isRight ? quizSession.streak + 1 : 0;
    const nextBest = Math.max(quizSession.bestStreak, nextStreak);
    setQuizSession({
      ...quizSession,
      answers: { ...quizSession.answers, [q.id]: choiceId },
      streak: nextStreak,
      bestStreak: nextBest,
    });
  };

  const handleQuizAdvance = () => {
    if (!quizSession) return;
    const isLast = quizSession.index + 1 >= quizSession.questions.length;
    if (isLast) {
      const score = quizSession.questions.filter(
        (q) => quizSession.answers[q.id] === q.correctId,
      ).length;
      trackEvent('tree_quiz_complete', {
        course: 'math106',
        category: quizCategory,
        score,
        total: quizSession.questions.length,
      });
      setQuizSession({ ...quizSession, finished: true });
    } else {
      setQuizSession({
        ...quizSession,
        index: quizSession.index + 1,
        hintVisible: false,
      });
    }
  };

  // ---------- SHARED NODE DETAIL RENDERER ----------
  const renderNodeDetails = (
    node: TreeNode,
    onJumpToNode: (targetId: string) => void = jumpToTreeNode,
  ) => {
    const styles = ACCENT_MAP[node.accent];
    return (
      <div className="space-y-3 border-t border-slate-200/80 pt-3 dark:border-slate-800">
        {/* When to choose */}
        <div className={`rounded-xl border p-3 ${styles.border} ${styles.softBg}`}>
          <div className="mb-1 text-xs font-bold text-slate-700 dark:text-slate-200">
            {tr.whenToUse}
          </div>
          <div className="text-sm leading-relaxed text-slate-800 dark:text-slate-100">
            <MathText text={pickText(node.whenToUse)} />
          </div>
        </div>

        {/* Core formulas */}
        {node.formulas.length > 0 && (
          <div className="space-y-2">
            <div className="text-xs font-bold text-slate-600 dark:text-slate-400">
              {tr.formulas}
            </div>
            <div className="space-y-2">
              {node.formulas.map((f, idx) => (
                <DisplayFormula key={idx} tex={f} />
              ))}
            </div>
          </div>
        )}

        {/* Execution steps */}
        {node.ruleSteps && node.ruleSteps.length > 0 && (
          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3 dark:border-slate-800 dark:bg-slate-800/50">
            <div className="mb-1.5 text-xs font-bold text-slate-700 dark:text-slate-300">
              {tr.steps}
            </div>
            <ol className="list-decimal space-y-1.5 ps-5 text-sm text-slate-700 dark:text-slate-200">
              {node.ruleSteps.map((step, i) => (
                <li key={i}>
                  <MathText text={pickText(step)} />
                </li>
              ))}
            </ol>
          </div>
        )}

        {/* Worked mini-example */}
        {node.example && (
          <div className="rounded-xl border border-emerald-200 bg-emerald-50/50 p-3 dark:border-emerald-900/60 dark:bg-emerald-950/20">
            <div className="mb-1.5 flex items-center gap-1.5 text-xs font-bold text-emerald-800 dark:text-emerald-300">
              <Sparkles className="h-3.5 w-3.5" />
              <span>{tr.miniExample}</span>
            </div>
            <div className="space-y-1.5">
              <DisplayFormula tex={node.example.integralTex} />
              <DisplayFormula tex={node.example.firstStepTex} />
            </div>
            <div className="mt-2 text-xs leading-relaxed text-emerald-900 dark:text-emerald-200">
              <MathText text={pickText(node.example.note)} />
            </div>
          </div>
        )}

        {/* Pitfall */}
        {node.pitfall && (
          <div className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50/70 p-3 text-xs leading-relaxed text-rose-900 dark:border-rose-900/60 dark:bg-rose-950/30 dark:text-rose-200">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600 dark:text-rose-400" />
            <div>
              <span className="font-bold">{tr.pitfall}: </span>
              <MathText text={pickText(node.pitfall)} />
            </div>
          </div>
        )}

        {/* Linked methods / cross-links */}
        {node.relatedLinks && node.relatedLinks.length > 0 && (
          <div className="space-y-1.5">
            <div className="flex items-center gap-1.5 text-xs font-bold text-slate-600 dark:text-slate-400">
              <Link2 className="h-3.5 w-3.5" />
              <span>{tr.linkedMethods}</span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {node.relatedLinks.map((lnk) => {
                const target = TREE_NODE_MAP[lnk.targetId];
                const chipAccent = target ? ACCENT_MAP[target.accent].pill : ACCENT_MAP.slate.pill;
                return (
                  <button
                    key={`${node.id}-${lnk.targetId}`}
                    type="button"
                    onClick={() => onJumpToNode(lnk.targetId)}
                    className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-semibold transition ${chipAccent}`}
                  >
                    <GitBranch className="h-3 w-3 shrink-0" />
                    <MathText text={pickText(lnk.label)} />
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Linked archived MATH 106 skills */}
        {(() => {
          const linkedSkills = collectNodeSkillIds(node);
          if (linkedSkills.length === 0) return null;
          return (
            <div className="space-y-1.5 pt-1">
              <div className="text-xs font-bold text-slate-600 dark:text-slate-400">
                {tr.practiceSkills}
              </div>
              <div className="flex flex-wrap gap-1.5">
                {linkedSkills.map((sid) => {
                  const sk = skillById.get(sid);
                  return (
                    <div key={sid} className="inline-flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => onOpenSkill(sid)}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-teal-800 px-2.5 py-1.5 text-xs font-semibold text-white shadow-sm transition hover:bg-teal-900"
                      >
                        <BookOpenCheck className="h-3.5 w-3.5 shrink-0" />
                        <span dir="ltr" className="font-mono">
                          {sid}
                        </span>
                        {sk && (
                          <span dir="ltr" className="math-ltr hidden max-w-[220px] truncate opacity-90 sm:inline">
                            · <MathText text={sk.title} />
                          </span>
                        )}
                      </button>
                      {sk?.videoUrl && (
                        <button
                          type="button"
                          onClick={() => onPlayVideo?.(sk)}
                          data-tree-video={sid}
                          aria-label={`${sk.videoTitle ?? sid} - The Organic Chemistry Tutor`}
                          title={`${sk.videoTitle ?? sid} - The Organic Chemistry Tutor`}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-rose-200 bg-rose-50 text-rose-700 transition hover:bg-rose-100 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-300"
                        >
                          <PlayCircle className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })()}
      </div>
    );
  };

  return (
    <div className="space-y-3 overflow-x-hidden">
      {/* Compact Single-Row Mode Header */}
      <section className="flex flex-wrap items-center justify-between gap-2.5 rounded-2xl border border-slate-200 bg-white px-3.5 py-2.5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center gap-2 text-teal-800 dark:text-teal-300">
          <GitBranch className="h-5 w-5 shrink-0" />
          <h1 className="text-sm font-bold sm:text-base">{tr.pageTitle}</h1>
        </div>

        <div className="flex flex-wrap gap-1.5 shrink-0">
          {(
            [
              ['tree', tr.tabTree, <GitBranch className="h-4 w-4" />],
              ['finder', tr.tabFinder, <Compass className="h-4 w-4" />],
              ['quiz', tr.tabQuiz, <Zap className="h-4 w-4" />],
            ] as const
          ).map(([tabKey, label, icon]) => {
            const active = subTab === tabKey;
            return (
              <button
                key={tabKey}
                type="button"
                onClick={() => setSubTab(tabKey)}
                className={`flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold transition sm:text-sm ${
                  active
                    ? 'bg-teal-800 text-white shadow-sm'
                    : 'border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700'
                }`}
              >
                {icon}
                <span>{label}</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* ================================================================ */}
      {/* TAB 1: FULL-WIDTH INTERACTIVE TREE GRAPH + LOOK-ALIKE MATRIX     */}
      {/* ================================================================ */}
      {subTab === 'tree' && (
        <div className="space-y-4">
          <div id="tree-canvas-section">
            <IntegrationTreeGraph
              skillById={skillById}
              focusRequest={focusRequest}
              renderNodeDetails={renderNodeDetails}
              showLookalikes={showLookalikes}
              onToggleLookalikes={() => setShowLookalikes((v) => !v)}
            />
          </div>

          {/* Look-Alike Comparison Matrix */}
          {showLookalikes && (
            <section className="space-y-4 rounded-2xl border border-amber-300/80 bg-white p-4 shadow-sm dark:border-amber-900/60 dark:bg-slate-900 sm:p-5">
              <div className="flex items-center gap-2 text-amber-800 dark:text-amber-300">
                <Table2 className="h-5 w-5 shrink-0" />
                <h2 className="text-base font-bold sm:text-lg">{tr.showLookalikes}</h2>
              </div>

              <div className="space-y-5">
                {LOOKALIKE_GROUPS.map((grp) => (
                  <div
                    key={grp.id}
                    className="rounded-xl border border-slate-200 bg-slate-50/50 p-3 dark:border-slate-800 dark:bg-slate-950/40 sm:p-4"
                  >
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                      <MathText text={pickText(grp.title)} />
                    </h3>
                    <p className="mt-0.5 mb-3 text-xs text-slate-600 dark:text-slate-400">
                      <MathText text={pickText(grp.description)} />
                    </p>

                    <div className="overflow-x-auto">
                      <table className="w-full min-w-[640px] border-collapse text-xs sm:text-sm">
                        <thead>
                          <tr className="border-b border-slate-200 text-start text-slate-500 dark:border-slate-800 dark:text-slate-400">
                            <th className="py-2 pe-3 font-bold">{tr.lookalikeColIntegral}</th>
                            <th className="py-2 px-3 font-bold">{tr.lookalikeColMethod}</th>
                            <th className="py-2 px-3 font-bold">{tr.lookalikeColResult}</th>
                            <th className="py-2 ps-3 text-end font-bold"></th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                          {grp.rows.map((row, idx) => (
                            <tr
                              key={idx}
                              className="transition hover:bg-white dark:hover:bg-slate-900/70"
                            >
                              <td className="py-2.5 pe-3">
                                <div dir="ltr" className="math-ltr">
                                  <MathText text={`$${row.integralTex}$`} />
                                </div>
                              </td>
                              <td className="py-2.5 px-3 font-semibold text-slate-800 dark:text-slate-200">
                                <MathText text={pickText(row.methodLabel)} />
                              </td>
                              <td className="py-2.5 px-3">
                                <div dir="ltr" className="math-ltr text-teal-800 dark:text-teal-300">
                                  <MathText text={`$${row.setupOrResultTex}$`} />
                                </div>
                              </td>
                              <td className="py-2.5 ps-3 text-end">
                                <div className="inline-flex items-center gap-1.5">
                                  <button
                                    type="button"
                                    onClick={() => jumpToTreeNode(row.nodeId)}
                                    className="rounded-lg border border-slate-300 bg-white px-2 py-1 text-[11px] font-semibold text-slate-700 hover:border-teal-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                                  >
                                    {tr.viewInTree}
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => onOpenSkill(row.skillId)}
                                    className="rounded-lg bg-teal-800 px-2 py-1 font-mono text-[11px] font-bold text-white hover:bg-teal-900"
                                  >
                                    {row.skillId}
                                  </button>
                                </div>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>
      )}

      {/* ================================================================ */}
      {/* TAB 2: INTERACTIVE GUIDED METHOD FINDER                          */}
      {/* ================================================================ */}
      {subTab === 'finder' && (
        <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400 sm:text-sm">
              {tr.finderStartPrompt}
            </p>
            <div className="flex items-center gap-2 shrink-0">
              {(finderHistory.length > 0 || finderResultId) && (
                <button
                  type="button"
                  onClick={handleFinderBack}
                  className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  <BackArrow className="h-3.5 w-3.5" />
                  <span>{tr.finderBack}</span>
                </button>
              )}
              <button
                type="button"
                onClick={handleFinderRestart}
                className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>{tr.finderRestart}</span>
              </button>
            </div>
          </div>

          {/* Breadcrumb path */}
          {finderHistory.length > 0 && (
            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3 dark:border-slate-800 dark:bg-slate-800/40">
              <div className="mb-1.5 text-[11px] font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                {tr.finderPath}
              </div>
              <div className="flex flex-wrap items-center gap-1.5 text-xs">
                {finderHistory.map((item, idx) => (
                  <React.Fragment key={idx}>
                    {idx > 0 && <ForwardArrow className="h-3.5 w-3.5 text-slate-400" />}
                    <span className="rounded-lg border border-teal-200 bg-white px-2.5 py-1 font-semibold text-teal-900 dark:border-teal-800 dark:bg-slate-900 dark:text-teal-200">
                      <MathText text={pickText(item.chosenLabel)} />
                    </span>
                  </React.Fragment>
                ))}
              </div>
            </div>
          )}

          {/* Resolved Method Recommendation OR Next Question */}
          {finderResultId && TREE_NODE_MAP[finderResultId] ? (
            (() => {
              const node = TREE_NODE_MAP[finderResultId];
              const styles = ACCENT_MAP[node.accent];
              return (
                <div className="space-y-4">
                  <div className={`rounded-2xl border p-4 ${styles.border} ${styles.softBg}`}>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span
                          dir="ltr"
                          className={`rounded-lg px-2.5 py-1 font-mono text-xs font-bold ${styles.badge}`}
                        >
                          {node.code}
                        </span>
                        <span className="rounded-md bg-white/80 px-2 py-0.5 text-[11px] font-bold text-slate-700 dark:bg-slate-900/70 dark:text-slate-200">
                          {tr.finderResultBadge}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => jumpToTreeNode(node.id)}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-white px-3 py-1.5 text-xs font-bold text-teal-900 shadow-sm hover:bg-teal-50 dark:bg-slate-900 dark:text-teal-300"
                      >
                        <GitBranch className="h-3.5 w-3.5" />
                        <span>{tr.viewInTree}</span>
                      </button>
                    </div>

                    <h2 className="mt-2.5 text-base font-bold text-slate-900 dark:text-white sm:text-lg">
                      <MathText text={pickText(node.title)} />
                    </h2>
                    <p className="mt-1 text-xs text-slate-600 dark:text-slate-300 sm:text-sm">
                      <MathText text={pickText(node.subtitle)} />
                    </p>
                  </div>

                  {renderNodeDetails(node)}
                </div>
              );
            })()
          ) : (
            <div className="space-y-3">
              <div className="rounded-xl bg-teal-50/70 p-4 dark:bg-teal-950/30">
                <h2 className="text-base font-bold text-teal-950 dark:text-teal-100 sm:text-lg">
                  <MathText text={pickText(currentFinderStep.question)} />
                </h2>
                {currentFinderStep.subtitle && (
                  <p className="mt-1 text-xs text-teal-800/80 dark:text-teal-300/80">
                    <MathText text={pickText(currentFinderStep.subtitle)} />
                  </p>
                )}
              </div>

              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {currentFinderStep.options.map((opt, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handleChooseFinderOption(opt)}
                    className="flex flex-col items-start justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 text-start transition hover:border-teal-500 hover:bg-white dark:border-slate-800 dark:bg-slate-800/50 dark:hover:border-teal-600 dark:hover:bg-slate-800"
                  >
                    <div className="flex w-full items-start justify-between gap-2">
                      <span className="text-sm font-bold text-slate-900 dark:text-white">
                        <MathText text={pickText(opt.label)} />
                      </span>
                      <ForwardArrow className="mt-0.5 h-4 w-4 shrink-0 text-teal-700 dark:text-teal-400" />
                    </div>
                    {opt.hintTex && (
                      <div
                        dir="ltr"
                        className="math-ltr w-full overflow-x-auto rounded-lg border border-slate-200/80 bg-white px-2.5 py-1.5 text-xs text-teal-900 dark:border-slate-700 dark:bg-slate-900 dark:text-teal-300"
                      >
                        <MathText text={`$${opt.hintTex}$`} />
                      </div>
                    )}
                  </button>
                ))}
              </div>
            </div>
          )}
        </section>
      )}

      {/* ================================================================ */}
      {/* TAB 3: "WHAT WOULD YOU DO?" RECOGNITION QUIZ                     */}
      {/* ================================================================ */}
      {subTab === 'quiz' && (
        <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-6">
          {!quizSession ? (
            /* ---- QUIZ SETUP ---- */
            <div className="space-y-5">
              <div className="space-y-1">
                <div className="flex items-center gap-2 text-teal-800 dark:text-teal-300">
                  <HelpCircle className="h-5 w-5" />
                  <h2 className="text-base font-bold sm:text-lg">{tr.quizTitle}</h2>
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-400 sm:text-sm">
                  {tr.quizSubtitle}
                </p>
              </div>

              <div>
                <div className="mb-2 text-xs font-bold text-slate-700 dark:text-slate-300">
                  {tr.quizCategoryLabel}
                </div>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
                  {(
                    [
                      ['all', tr.quizAll],
                      ['lookalikes', tr.quizLookalikes],
                      ['standard_usub', tr.quizStandardUsub],
                      ['ibp', tr.quizIbp],
                      ['trig', tr.quizTrig],
                      ['partial_misc', tr.quizPartialMisc],
                      ['improper_def', tr.quizImproperDef],
                    ] as const
                  ).map(([catKey, catLabel]) => {
                    const active = quizCategory === catKey;
                    return (
                      <button
                        key={catKey}
                        type="button"
                        onClick={() => setQuizCategory(catKey)}
                        className={`flex items-center justify-between rounded-xl border px-3 py-2.5 text-xs font-bold transition ${
                          active
                            ? 'border-teal-700 bg-teal-50 text-teal-900 ring-1 ring-teal-700 dark:border-teal-500 dark:bg-teal-950/50 dark:text-teal-200'
                            : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-800/50 dark:text-slate-200'
                        }`}
                      >
                        <span className="truncate">{catLabel}</span>
                        <span dir="ltr" className="ms-2 rounded bg-white/80 px-1.5 py-0.5 font-mono text-[11px] text-slate-600 dark:bg-slate-900 dark:text-slate-300">
                          {quizCategoryCounts[catKey]}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <label className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-rose-200 bg-rose-50/50 px-3.5 py-2.5 text-xs font-bold text-rose-900 dark:border-rose-900/60 dark:bg-rose-950/25 dark:text-rose-200">
                <input
                  type="checkbox"
                  checked={quizHighYieldOnly}
                  onChange={(e) => setQuizHighYieldOnly(e.target.checked)}
                  className="h-4 w-4 rounded border-rose-400 text-teal-700 focus:ring-teal-600"
                />
                <span>{tr.quizHighYieldOnly}</span>
              </label>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-bold text-slate-700 dark:text-slate-300">
                    {tr.quizCountLabel}:
                  </span>
                  {([5, 10, 15, 0] as const).map((cnt) => {
                    const active = quizCountChoice === cnt;
                    return (
                      <button
                        key={cnt}
                        type="button"
                        onClick={() => setQuizCountChoice(cnt)}
                        className={`rounded-lg border px-3 py-1.5 text-xs font-bold transition ${
                          active
                            ? 'border-teal-700 bg-teal-800 text-white'
                            : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
                        }`}
                      >
                        {cnt === 0 ? tr.quizCountAll : cnt}
                      </button>
                    );
                  })}
                </div>

                <button
                  type="button"
                  onClick={() => startQuiz()}
                  className="inline-flex items-center gap-2 rounded-xl bg-teal-800 px-5 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-teal-900"
                >
                  <Play className="h-4 w-4" />
                  <span>{tr.quizStart}</span>
                </button>
              </div>
            </div>
          ) : quizSession.finished ? (
            /* ---- QUIZ SUMMARY ---- */
            (() => {
              const total = quizSession.questions.length;
              const correctQs = quizSession.questions.filter(
                (q) => quizSession.answers[q.id] === q.correctId,
              );
              const missedQs = quizSession.questions.filter(
                (q) => quizSession.answers[q.id] !== q.correctId,
              );
              const acc = total > 0 ? Math.round((100 * correctQs.length) / total) : 0;

              return (
                <div className="space-y-5">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-2 text-teal-800 dark:text-teal-300">
                      <Award className="h-6 w-6" />
                      <h2 className="text-lg font-bold">{tr.quizScoreTitle}</h2>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      {missedQs.length > 0 && (
                        <button
                          type="button"
                          onClick={() => startQuiz(missedQs)}
                          className="inline-flex items-center gap-1.5 rounded-xl bg-rose-700 px-4 py-2 text-xs font-bold text-white hover:bg-rose-800"
                        >
                          <RotateCcw className="h-3.5 w-3.5" />
                          <span>{tr.quizRetryMissed} ({missedQs.length})</span>
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => setQuizSession(null)}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-teal-800 px-4 py-2 text-xs font-bold text-white hover:bg-teal-900"
                      >
                        <Play className="h-3.5 w-3.5" />
                        <span>{tr.quizNewQuiz}</span>
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                    <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-800/50">
                      <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                        {tr.quizAccuracy}
                      </div>
                      <div className="mt-1 text-2xl font-extrabold text-teal-800 dark:text-teal-300">
                        {acc}%{' '}
                        <span dir="ltr" className="text-sm font-mono text-slate-500">
                          ({correctQs.length}/{total})
                        </span>
                      </div>
                    </div>
                    <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-800/50">
                      <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                        {tr.quizBestStreak}
                      </div>
                      <div className="mt-1 text-2xl font-extrabold text-amber-700 dark:text-amber-300">
                        {quizSession.bestStreak}
                      </div>
                    </div>
                    <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-800/50">
                      <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                        {tr.quizMissedHeading}
                      </div>
                      <div className="mt-1 text-2xl font-extrabold text-rose-700 dark:text-rose-400">
                        {missedQs.length}
                      </div>
                    </div>
                  </div>

                  {missedQs.length === 0 ? (
                    <div className="flex items-center gap-2 rounded-xl border border-emerald-300 bg-emerald-50 p-4 text-sm font-bold text-emerald-900 dark:border-emerald-800 dark:bg-emerald-950/30 dark:text-emerald-200">
                      <CheckCircle2 className="h-5 w-5 shrink-0" />
                      <span>{tr.quizAllPerfect}</span>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200">
                        {tr.quizMissedHeading}
                      </h3>
                      {missedQs.map((mq) => {
                        const correctChoice = mq.choices.find((c) => c.id === mq.correctId)!;
                        return (
                          <div
                            key={mq.id}
                            className="space-y-2 rounded-xl border border-rose-200 bg-rose-50/40 p-3.5 dark:border-rose-900/50 dark:bg-rose-950/20"
                          >
                            <DisplayFormula tex={mq.integralTex} />
                            <div className="text-xs font-bold text-emerald-800 dark:text-emerald-300">
                              <MathText text={pickText(correctChoice.text)} />
                            </div>
                            <div className="text-xs text-slate-700 dark:text-slate-300">
                              <MathText text={pickText(mq.explanation)} />
                            </div>
                            <div className="flex flex-wrap gap-2 pt-1">
                              <button
                                type="button"
                                onClick={() => jumpToTreeNode(mq.nodeId)}
                                className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 hover:border-teal-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                              >
                                <GitBranch className="h-3.5 w-3.5" />
                                <span>{tr.viewInTree}</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => onOpenSkill(mq.skillId)}
                                className="inline-flex items-center gap-1 rounded-lg bg-teal-800 px-2.5 py-1 text-xs font-semibold text-white hover:bg-teal-900"
                              >
                                <BookOpenCheck className="h-3.5 w-3.5" />
                                <span>{tr.practiceSkillBtn} {mq.skillId}</span>
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })()
          ) : (
            /* ---- ACTIVE QUESTION ---- */
            (() => {
              const q = quizSession.questions[quizSession.index];
              const chosenId = quizSession.answers[q.id];
              const answered = Boolean(chosenId);
              const isCorrect = chosenId === q.correctId;
              const answeredCount = Object.keys(quizSession.answers).length;
              const scoreSoFar = quizSession.questions.filter(
                (item) => quizSession.answers[item.id] === item.correctId,
              ).length;
              const progressPct = Math.round(
                ((quizSession.index + (answered ? 1 : 0)) / quizSession.questions.length) * 100,
              );

              return (
                <div className="space-y-4">
                  {/* Top progress bar */}
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2 text-xs font-bold text-slate-700 dark:text-slate-300">
                      <span>
                        {tr.quizQuestionLabel}{' '}
                        <span dir="ltr">
                          {quizSession.index + 1} / {quizSession.questions.length}
                        </span>
                      </span>
                      <span
                        dir="ltr"
                        className="rounded-md bg-teal-50 px-2 py-0.5 font-mono text-teal-800 dark:bg-teal-950/50 dark:text-teal-300"
                      >
                        {scoreSoFar}/{answeredCount}
                      </span>
                      {quizSession.streak >= 2 && (
                        <span className="rounded-md bg-amber-100 px-2 py-0.5 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300">
                          🔥 {quizSession.streak}
                        </span>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => setQuizSession(null)}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-semibold text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300"
                    >
                      <X className="h-3.5 w-3.5" />
                      <span>{tr.quizExit}</span>
                    </button>
                  </div>

                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                    <div
                      className="h-full bg-teal-700 transition-all"
                      style={{ width: `${progressPct}%` }}
                    />
                  </div>

                  {/* Integral prompt card */}
                  <div className="space-y-3 rounded-2xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-800/40">
                    <DisplayFormula tex={q.integralTex} />
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="text-sm font-bold text-slate-900 dark:text-white">
                        <MathText text={pickText(q.prompt)} />
                      </p>
                      {!answered && !quizSession.hintVisible && (
                        <button
                          type="button"
                          onClick={() =>
                            setQuizSession({ ...quizSession, hintVisible: true })
                          }
                          className="inline-flex items-center gap-1 rounded-lg border border-amber-300 bg-amber-50 px-2.5 py-1 text-xs font-bold text-amber-900 hover:bg-amber-100 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-200"
                        >
                          <Lightbulb className="h-3.5 w-3.5" />
                          <span>{tr.quizHint}</span>
                        </button>
                      )}
                    </div>

                    {quizSession.hintVisible && !answered && (
                      <div className="rounded-xl border border-amber-200 bg-amber-50/70 px-3 py-2 text-xs text-amber-950 dark:border-amber-900/50 dark:bg-amber-950/30 dark:text-amber-200">
                        <MathText text={pickText(q.hint)} />
                      </div>
                    )}
                  </div>

                  {/* 4 Choices */}
                  <div className="grid grid-cols-1 gap-2.5">
                    {q.choices.map((ch) => {
                      const isThisChosen = chosenId === ch.id;
                      const isThisCorrect = ch.id === q.correctId;
                      let btnCls =
                        'border-slate-200 bg-white text-slate-800 hover:border-teal-500 hover:bg-teal-50/30 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100 dark:hover:border-teal-600';
                      if (answered) {
                        if (isThisCorrect) {
                          btnCls =
                            'border-emerald-500 bg-emerald-50 text-emerald-950 ring-1 ring-emerald-500 dark:border-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-100';
                        } else if (isThisChosen) {
                          btnCls =
                            'border-rose-500 bg-rose-50 text-rose-950 ring-1 ring-rose-500 dark:border-rose-700 dark:bg-rose-950/40 dark:text-rose-100';
                        } else {
                          btnCls =
                            'border-slate-200 bg-slate-50/60 text-slate-500 opacity-75 dark:border-slate-800 dark:bg-slate-900/50 dark:text-slate-400';
                        }
                      }

                      return (
                        <button
                          key={ch.id}
                          type="button"
                          disabled={answered}
                          onClick={() => handleSelectQuizChoice(ch.id)}
                          className={`flex items-start justify-between gap-3 rounded-xl border p-3.5 text-start text-sm font-semibold transition ${btnCls}`}
                        >
                          <div className="flex min-w-0 flex-1 items-start gap-2.5">
                            <span
                              dir="ltr"
                              className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md border border-current/25 font-mono text-xs font-bold uppercase"
                            >
                              {ch.id}
                            </span>
                            <span className="min-w-0 flex-1 leading-relaxed">
                              <MathText text={pickText(ch.text)} />
                            </span>
                          </div>
                          {answered && isThisCorrect && (
                            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600 dark:text-emerald-400" />
                          )}
                          {answered && isThisChosen && !isThisCorrect && (
                            <XCircle className="mt-0.5 h-5 w-5 shrink-0 text-rose-600 dark:text-rose-400" />
                          )}
                        </button>
                      );
                    })}
                  </div>

                  {/* Explanation Feedback Panel after answering */}
                  {answered && (
                    <div
                      className={`space-y-3 rounded-2xl border p-4 ${
                        isCorrect
                          ? 'border-emerald-300 bg-emerald-50/60 dark:border-emerald-800 dark:bg-emerald-950/25'
                          : 'border-rose-300 bg-rose-50/60 dark:border-rose-800 dark:bg-rose-950/25'
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div
                          className={`text-sm font-bold ${
                            isCorrect
                              ? 'text-emerald-900 dark:text-emerald-200'
                              : 'text-rose-900 dark:text-rose-200'
                          }`}
                        >
                          {isCorrect ? tr.quizCorrect : tr.quizWrong}
                        </div>
                        <span className="rounded-lg bg-white/90 px-2.5 py-1 text-xs font-bold text-slate-700 shadow-sm dark:bg-slate-900 dark:text-slate-200">
                          {tr.quizTreePath}: <MathText text={pickText(q.treePath)} />
                        </span>
                      </div>

                      <p className="text-sm leading-relaxed text-slate-800 dark:text-slate-100">
                        <MathText text={pickText(q.explanation)} />
                      </p>

                      <div>
                        <div className="mb-1 text-xs font-bold text-slate-600 dark:text-slate-300">
                          {tr.quizFirstStep}
                        </div>
                        <DisplayFormula tex={q.firstStepTex} />
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                        <div className="flex flex-wrap gap-2">
                          <button
                            type="button"
                            onClick={() => jumpToTreeNode(q.nodeId)}
                            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-slate-800 hover:border-teal-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                          >
                            <GitBranch className="h-3.5 w-3.5" />
                            <span>{tr.viewInTree}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => onOpenSkill(q.skillId)}
                            className="inline-flex items-center gap-1.5 rounded-xl bg-teal-800 px-3 py-2 text-xs font-bold text-white hover:bg-teal-900"
                          >
                            <BookOpenCheck className="h-3.5 w-3.5" />
                            <span>
                              {tr.practiceSkillBtn}{' '}
                              <span dir="ltr" className="font-mono">
                                {q.skillId}
                              </span>
                            </span>
                          </button>
                        </div>

                        <button
                          type="button"
                          onClick={handleQuizAdvance}
                          className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2 text-xs font-bold text-white hover:bg-slate-800 dark:bg-white dark:text-slate-900 dark:hover:bg-slate-100"
                        >
                          <span>
                            {quizSession.index + 1 >= quizSession.questions.length
                              ? tr.quizFinish
                              : tr.quizNext}
                          </span>
                          <ForwardArrow className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })()
          )}
        </section>
      )}
    </div>
  );
};
