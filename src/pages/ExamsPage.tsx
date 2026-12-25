import React, { useEffect, useMemo, useState } from 'react';
import { Award, Clock, ExternalLink, FileText, Play, PlayCircle, Search, Shuffle, X } from 'lucide-react';
import type { MathDataset, QuestionData } from '../types';
import { getText } from '../i18n';
import { useProgressStore } from '../store/useProgressStore';
import { DisplayFormula, MathText } from '../components/MathText';
import { QuestionCard } from '../components/QuestionCard';
import { useSavedWhiteboardIds } from '../utils/whiteboardStore';

interface ExamsPageProps {
  dataset: MathDataset;
  onOpenSkill: (skillId: string) => void;
}

type DrillScope = 'tier1' | 'all_final' | 'mid1' | 'mid2' | 'apps' | 'hard_bookmarked';

function shufflePick<T>(arr: T[], count: number): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy.slice(0, count);
}

function formatSeconds(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export const ExamsPage: React.FC<ExamsPageProps> = ({ dataset, onOpenSkill }) => {
  const { state, addExamAttempt } = useProgressStore();
  const t = getText(state.settings.lang);

  const [subTab, setSubTab] = useState<'blind' | 'past' | 'formulas'>('blind');
  const [drillScope, setDrillScope] = useState<DrillScope>('tier1');
  const [drillCount, setDrillCount] = useState<number>(10);

  // Active exam/drill session
  const [activeSession, setActiveSession] = useState<{
    kind: 'blind' | 'past_final';
    title: string;
    questions: QuestionData[];
  } | null>(null);
  const [elapsedSec, setElapsedSec] = useState(0);

  // Formula sheet filter
  const [formulaSearch, setFormulaSearch] = useState('');
  const savedBoardIds = useSavedWhiteboardIds();

  useEffect(() => {
    if (!activeSession) return;
    setElapsedSec(0);
    const id = setInterval(() => setElapsedSec((s) => s + 1), 1000);
    return () => clearInterval(id);
  }, [activeSession]);

  const skillById = useMemo(() => new Map(dataset.skills.map((s) => [s.id, s])), [dataset.skills]);
  const questionById = useMemo(
    () => new Map(dataset.questions.map((q) => [q.id, q])),
    [dataset.questions],
  );

  const handleStartBlind = () => {
    const tier1Ids = new Set(dataset.skills.filter((s) => s.finalTier === 1).map((s) => s.id));
    let pool: QuestionData[];
    if (drillScope === 'tier1') {
      pool = dataset.questions.filter((q) => tier1Ids.has(q.skillId));
    } else if (drillScope === 'all_final') {
      pool = dataset.questions.filter((q) => q.isFinal);
    } else if (drillScope === 'mid1' || drillScope === 'mid2' || drillScope === 'apps') {
      pool = dataset.questions.filter((q) => q.scope === drillScope);
    } else {
      pool = dataset.questions.filter((q) => {
        const p = state.questionProgress[q.id];
        return p?.bookmarked || p?.status === 'hard' || p?.status === 'review';
      });
    }
    if (pool.length === 0) pool = dataset.questions;
    const picked = shufflePick(pool, Math.min(drillCount, pool.length));
    setActiveSession({
      kind: 'blind',
      title: `Blind Drill (${drillScope.toUpperCase()} · ${picked.length} Qs)`,
      questions: picked,
    });
  };

  const handleStartPastFinal = (examName: string) => {
    const pf = dataset.pastFinals.find((p) => p.exam === examName);
    if (!pf) return;
    const qs = pf.questionIds
      .map((id) => questionById.get(id))
      .filter((q): q is QuestionData => Boolean(q));
    setActiveSession({
      kind: 'past_final',
      title: `Past Final: ${examName}`,
      questions: qs,
    });
  };

  const handleFinishSession = () => {
    if (!activeSession) return;
    const correctCount = activeSession.questions.filter(
      (q) => state.questionProgress[q.id]?.status === 'mastered',
    ).length;
    addExamAttempt({
      id: `att_${Date.now()}`,
      kind: activeSession.kind,
      title: activeSession.title,
      questionIds: activeSession.questions.map((q) => q.id),
      correctCount,
      totalCount: activeSession.questions.length,
      durationSec: elapsedSec,
      completedAt: new Date().toISOString(),
    });
    setActiveSession(null);
  };

  const filteredSectionsForFormulas = useMemo(() => {
    const q = formulaSearch.trim().toLowerCase();
    return dataset.sections
      .map((sec) => {
        const sks = sec.skillIds
          .map((id) => skillById.get(id)!)
          .filter(
            (sk) =>
              sk &&
              (!q ||
                sk.id.toLowerCase().includes(q) ||
                sk.section.toLowerCase().includes(q) ||
                sk.title.toLowerCase().includes(q) ||
                sk.formulas.some((f) => f.toLowerCase().includes(q))),
          );
        return { sec, sks };
      })
      .filter((item) => item.sks.length > 0);
  }, [dataset.sections, skillById, formulaSearch]);

  if (activeSession) {
    return (
      <div className="space-y-4">
        <div className="sticky top-16 z-20 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-teal-300 bg-white px-4 py-3 shadow-md dark:border-teal-800 dark:bg-slate-900">
          <div>
            <div dir="ltr" className="math-ltr text-sm font-bold text-teal-900 dark:text-teal-200">
              {activeSession.title}
            </div>
            <div className="flex items-center gap-2 text-xs text-slate-500">
              <Clock className="h-3.5 w-3.5" />
              <span>
                {t.exams.timerLabel}: <strong dir="ltr">{formatSeconds(elapsedSec)}</strong>
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleFinishSession}
              className="rounded-xl bg-emerald-700 px-3.5 py-2 text-xs font-bold text-white hover:bg-emerald-800"
            >
              {t.exams.finishDrill}
            </button>
            <button
              type="button"
              onClick={() => setActiveSession(null)}
              className="flex items-center gap-1 rounded-xl border border-slate-300 px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300"
            >
              <X className="h-4 w-4" />
              <span>{t.exams.exitSession}</span>
            </button>
          </div>
        </div>

        <div className="space-y-4">
          {activeSession.questions.map((q, idx) => (
            <QuestionCard
              key={q.id}
              question={q}
              indexLabel={`#${idx + 1}`}
              skillTitle={skillById.get(q.skillId)?.title}
              hideSkillBadge={true}
              hasSavedBoard={savedBoardIds.has(q.id)}
              onOpenSkill={onOpenSkill}
            />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Navigation Sub-tabs */}
      <div className="rounded-2xl border border-slate-200 bg-white p-3 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap gap-1.5">
          {(
            [
              ['blind', t.exams.blindTab, <Shuffle className="h-4 w-4" />],
              ['past', t.exams.pastTab, <Award className="h-4 w-4" />],
              ['formulas', t.exams.formulaTab, <FileText className="h-4 w-4" />],
            ] as const
          ).map(([k, lbl, icon]) => (
            <button
              key={k}
              type="button"
              onClick={() => setSubTab(k)}
              className={`flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-bold transition ${
                subTab === k
                  ? 'bg-teal-800 text-white shadow-sm'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300'
              }`}
            >
              {icon}
              <span>{lbl}</span>
            </button>
          ))}
        </div>
      </div>

      {subTab === 'blind' && (
        <div className="space-y-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-5 space-y-4">
            <p className="text-sm text-slate-600 dark:text-slate-300">{t.exams.blindDesc}</p>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-bold text-slate-700 dark:text-slate-200">
                  {t.exams.scopeLabel}
                </label>
                <select
                  value={drillScope}
                  onChange={(e) => setDrillScope(e.target.value as DrillScope)}
                  className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
                >
                  <option value="tier1">{t.exams.scopeTier1}</option>
                  <option value="all_final">{t.exams.scopeAllFinal}</option>
                  <option value="mid1">{t.exams.scopeMid1}</option>
                  <option value="mid2">{t.exams.scopeMid2}</option>
                  <option value="apps">{t.exams.scopeApps}</option>
                  <option value="hard_bookmarked">{t.exams.scopeHard}</option>
                </select>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-bold text-slate-700 dark:text-slate-200">
                  {t.exams.countLabel}
                </label>
                <div className="flex gap-2">
                  {[5, 10, 15].map((cnt) => (
                    <button
                      key={cnt}
                      type="button"
                      onClick={() => setDrillCount(cnt)}
                      className={`flex-1 rounded-xl border py-2 text-sm font-bold transition ${
                        drillCount === cnt
                          ? 'border-teal-800 bg-teal-800 text-white'
                          : 'border-slate-300 bg-slate-50 text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
                      }`}
                    >
                      {cnt}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={handleStartBlind}
              className="flex items-center gap-2 rounded-xl bg-rose-700 px-5 py-2.5 text-sm font-bold text-white hover:bg-rose-800"
            >
              <Play className="h-4 w-4" />
              <span>{t.exams.startDrill}</span>
            </button>
          </div>

          {state.examHistory.length > 0 && (
            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
              <h2 className="mb-3 text-sm font-bold text-slate-900 dark:text-white">
                {t.exams.recentHistory}
              </h2>
              <div className="space-y-2">
                {state.examHistory.slice(0, 10).map((att) => (
                  <div
                    key={att.id}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 px-3 py-2 text-xs dark:border-slate-800"
                  >
                    <span dir="ltr" className="font-mono font-semibold text-slate-800 dark:text-slate-200">
                      {att.title}
                    </span>
                    <div dir="ltr" className="flex items-center gap-3 font-mono text-slate-500">
                      <span className="font-bold text-emerald-700 dark:text-emerald-300">
                        {att.correctCount}/{att.totalCount}
                      </span>
                      <span>{formatSeconds(att.durationSec)}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {subTab === 'past' && (
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-5">
          <h2 className="mb-3 text-base font-bold text-slate-900 dark:text-white">
            {t.exams.selectPastExam}
          </h2>
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
            {dataset.pastFinals.map((pf) => (
              <button
                key={pf.exam}
                type="button"
                onClick={() => handleStartPastFinal(pf.exam)}
                className="flex items-center justify-between rounded-xl border border-slate-200 p-3 text-start transition hover:border-rose-500 hover:bg-rose-50/40 dark:border-slate-800 dark:hover:bg-slate-800"
              >
                <div>
                  <div dir="ltr" className="font-mono text-sm font-bold text-slate-900 dark:text-white">
                    {pf.exam}
                  </div>
                  <div className="text-xs text-slate-500">
                    {pf.questionIds.length} Qs {pf.isRecent ? '· Recent' : ''}
                  </div>
                </div>
                <span className="rounded-lg bg-teal-800 px-2.5 py-1 text-xs font-bold text-white">
                  {t.exams.startMock}
                </span>
              </button>
            ))}
          </div>
        </div>
      )}

      {subTab === 'formulas' && (
        <div className="space-y-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center gap-2 rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 dark:border-slate-700 dark:bg-slate-800">
              <Search className="h-4 w-4 text-teal-700" />
              <input
                value={formulaSearch}
                onChange={(e) => setFormulaSearch(e.target.value)}
                placeholder={t.exams.formulaSearchPlaceholder}
                className="w-full bg-transparent text-sm outline-none dark:text-white"
              />
            </div>
          </div>

          {/* Dr. Tariq Reference Right Triangles */}
          {!formulaSearch.trim() && (
            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
              <h3 dir="ltr" className="math-ltr mb-3 text-sm font-bold text-teal-900 dark:text-teal-300">
                Section 7.3 — Trigonometric Substitution Reference Triangles
              </h3>
              <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
                {['tri_sin.svg', 'tri_tan.svg', 'tri_sec.svg'].map((svg) => (
                  <div key={svg} className="flex justify-center rounded-xl border border-slate-200 bg-white p-2">
                    <img
                      src={`${import.meta.env.BASE_URL}figures/${svg}`}
                      alt={svg}
                      className="max-w-full h-auto"
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Formulas by Section */}
          <div className="space-y-4">
            {filteredSectionsForFormulas.map(({ sec, sks }) => (
              <div
                key={sec.id}
                className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900"
              >
                <div dir="ltr" className="math-ltr mb-3 border-b border-slate-200 pb-2 text-sm font-bold text-teal-900 dark:border-slate-800 dark:text-teal-300">
                  Section {sec.id}: <MathText text={sec.title} /> ({sec.booklet})
                </div>
                <div className="space-y-3">
                  {sks.map((sk) => (
                    <div
                      key={sk.id}
                      className="rounded-xl border border-slate-200/70 bg-slate-50/60 p-3 dark:border-slate-800 dark:bg-slate-800/40"
                    >
                      <div className="mb-1.5 flex items-center justify-between gap-2">
                        <div dir="ltr" className="math-ltr text-xs font-bold text-slate-800 dark:text-slate-100">
                          <span className="mr-1.5 font-mono text-teal-700 dark:text-teal-300">
                            {sk.id}
                          </span>
                          <MathText text={sk.title} />
                        </div>
                        <div className="flex shrink-0 items-center gap-2">
                          {sk.videoUrl && (
                            <a
                              href={sk.videoUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              data-formula-video={sk.id}
                              title={`${sk.videoTitle ?? ''} - The Organic Chemistry Tutor`}
                              className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50/70 px-2 py-0.5 text-[11px] font-bold text-rose-700 hover:bg-rose-100 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-300"
                            >
                              <PlayCircle className="h-3 w-3 shrink-0" />
                              <span>{t.study.videoWatchShort}</span>
                              <ExternalLink className="h-2.5 w-2.5 shrink-0" />
                            </a>
                          )}
                          <button
                            type="button"
                            onClick={() => onOpenSkill(sk.id)}
                            className="shrink-0 text-[11px] font-bold text-teal-700 underline dark:text-teal-400"
                          >
                            {t.plan.openSkill}
                          </button>
                        </div>
                      </div>
                      <div className="space-y-1.5">
                        {sk.formulas.map((f, idx) => (
                          <DisplayFormula key={idx} tex={f} />
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
