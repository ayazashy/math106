import React, { useMemo } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  CheckCircle2,
  Download,
  Flame,
  GitBranch,
  Minus,
  Plus,
  AlertTriangle,
  Sparkles,
  StickyNote,
  Target,
} from 'lucide-react';
import type { DashboardTargetMode, MathDataset, QuestionData, Scope, SkillData } from '../types';
import { getText } from '../i18n';
import { useProgressStore } from '../store/useProgressStore';
import { MathText } from '../components/MathText';
import { FinalPriorityTables } from '../components/FinalPriorityTables';
import { CombinedNotesCard } from '../components/CombinedNotesCard';

interface DashboardPageProps {
  dataset: MathDataset;
  onOpenSkill: (skillId: string, questionId?: string, modeOverride?: 'priority' | 'syllabus') => void;
  onOpenGlobalQueue: (queue: 'bookmarked' | 'hardOrReview') => void;
  onOpenTree: () => void;
  onPlayVideo?: (skill: SkillData) => void;
}

export const DashboardPage: React.FC<DashboardPageProps> = ({
  dataset,
  onOpenSkill,
  onOpenGlobalQueue,
  onOpenTree,
  onPlayVideo,
}) => {
  const { state, setDashboardTarget } = useProgressStore();
  const t = getText(state.settings.lang);
  const isRtl = state.settings.lang === 'ar';
  const ArrowIcon = isRtl ? ArrowLeft : ArrowRight;

  const targetMode: DashboardTargetMode = state.settings.dashboardTargetMode ?? 'all';
  const maxFinals = Math.max(1, dataset.pastFinals.length);
  const lastX = Math.max(
    1,
    Math.min(maxFinals, state.settings.dashboardLastFinalsCount || 8),
  );

  const stats = useMemo(() => {
    const countsByScope: Record<Scope, { total: number; mastered: number }> = {
      mid1: { total: 0, mastered: 0 },
      mid2: { total: 0, mastered: 0 },
      apps: { total: 0, mastered: 0 },
    };

    const selectedFinals = dataset.pastFinals.slice(0, lastX);
    const targetQuestionIdSet = new Set<string>();
    if (targetMode === 'all') {
      for (const q of dataset.questions) targetQuestionIdSet.add(q.id);
    } else if (targetMode === 'finals') {
      for (const q of dataset.questions) {
        if (q.isFinal) targetQuestionIdSet.add(q.id);
      }
    } else {
      for (const pf of selectedFinals) {
        for (const qid of pf.questionIds) targetQuestionIdSet.add(qid);
      }
    }

    const rangeLabel =
      selectedFinals.length > 1
        ? `${selectedFinals[0].exam.replace('-final', '')} – ${selectedFinals[selectedFinals.length - 1].exam.replace('-final', '')}`
        : selectedFinals[0]?.exam.replace('-final', '') ?? '';

    let targetTotal = 0;
    let targetMastered = 0;
    let bookmarkedCount = 0;
    let hardReviewCount = 0;

    const bySection: Record<string, { total: number; mastered: number }> = {};
    for (const sec of dataset.sections) {
      bySection[sec.id] = { total: 0, mastered: 0 };
    }
    const bySkillSolved: Record<string, number> = {};
    const bySkillTotal: Record<string, number> = {};

    for (const q of dataset.questions) {
      const prog = state.questionProgress[q.id];
      const st = prog?.status ?? 'unseen';
      if (prog?.bookmarked) bookmarkedCount++;
      if (st === 'hard' || st === 'review') hardReviewCount++;

      if (!targetQuestionIdSet.has(q.id)) continue;

      targetTotal++;
      countsByScope[q.scope].total++;
      if (!bySection[q.section]) bySection[q.section] = { total: 0, mastered: 0 };
      bySection[q.section].total++;
      bySkillTotal[q.skillId] = (bySkillTotal[q.skillId] ?? 0) + 1;

      if (st === 'mastered') {
        targetMastered++;
        countsByScope[q.scope].mastered++;
        bySection[q.section].mastered++;
        bySkillSolved[q.skillId] = (bySkillSolved[q.skillId] ?? 0) + 1;
      }
    }

    // Recommend highest-priority Final skill not yet mastered
    const rankedFinals = dataset.skills
      .filter((s) => s.finalCount > 0)
      .sort((a, b) => (a.finalRank ?? 999) - (b.finalRank ?? 999));

    const recommendedSkill: SkillData =
      rankedFinals.find(
        (s) =>
          state.skillStatus[s.id] !== 'mastered' &&
          (bySkillSolved[s.id] ?? 0) < (bySkillTotal[s.id] || s.allCount),
      ) ?? rankedFinals[0];

    const lastSkill = state.lastVisited.skillId
      ? dataset.skills.find((s) => s.id === state.lastVisited.skillId) ?? null
      : null;

    const lastQuestion: QuestionData | null = state.lastVisited.questionId
      ? dataset.questions.find((q) => q.id === state.lastVisited.questionId) ?? null
      : null;

    const notesCount =
      Object.values(state.skillNotes).filter((v) => v && v.trim().length > 0).length +
      Object.values(state.questionProgress).filter((p) => p?.note && p.note.trim().length > 0).length;

    return {
      countsByScope,
      targetTotal,
      targetMastered,
      rangeLabel,
      bookmarkedCount,
      hardReviewCount,
      notesCount,
      bySection,
      bySkillSolved,
      bySkillTotal,
      recommendedSkill,
      lastSkill,
      lastQuestion,
    };
  }, [
    dataset,
    lastX,
    state.questionProgress,
    state.skillStatus,
    state.skillNotes,
    state.lastVisited,
    targetMode,
  ]);

  const pct = (done: number, tot: number) => (tot > 0 ? Math.round((100 * done) / tot) : 0);

  const primaryCardTitle =
    targetMode === 'all'
      ? t.dashboard.targetAllCardTitle
      : targetMode === 'finals'
        ? t.dashboard.targetFinalsCardTitle
        : `${t.dashboard.targetLastXCardPrefix} ${lastX} ${t.dashboard.targetFinalsUnit}`;

  return (
    <div className="space-y-5">
      {/* Hero Banner */}
      <section className="rounded-2xl bg-gradient-to-br from-teal-900 via-teal-800 to-slate-900 p-5 text-white shadow-md sm:p-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-1.5">
            <h1 className="text-xl font-bold sm:text-2xl">{t.dashboard.welcomeTitle}</h1>
            <p className="max-w-2xl text-sm text-teal-100/90 leading-relaxed">
              {t.dashboard.welcomeDesc}
            </p>
          </div>

          <div className="flex flex-wrap gap-2.5 shrink-0">
            {stats.lastSkill && (
              <button
                type="button"
                onClick={() =>
                  onOpenSkill(stats.lastSkill!.id, stats.lastQuestion?.id)
                }
                className="flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-bold text-teal-950 shadow hover:bg-teal-50"
              >
                <span>
                  {t.dashboard.continueBtn} ({stats.lastSkill.id})
                </span>
                <ArrowIcon className="h-4 w-4" />
              </button>
            )}

            <button
              type="button"
              onClick={() => onOpenSkill(stats.recommendedSkill.id, undefined, 'priority')}
              className="flex items-center gap-2 rounded-xl bg-rose-700 px-4 py-2.5 text-sm font-bold text-white shadow hover:bg-rose-800"
            >
              <Sparkles className="h-4 w-4" />
              <span>
                {t.dashboard.startRecommended}: <span dir="ltr">{stats.recommendedSkill.id}</span>
              </span>
            </button>

            <button
              type="button"
              onClick={onOpenTree}
              className="flex items-center gap-2 rounded-xl border border-white/25 bg-white/10 px-4 py-2.5 text-sm font-bold text-white shadow hover:bg-white/20"
            >
              <GitBranch className="h-4 w-4" />
              <span>{t.dashboard.openTreeBtn}</span>
            </button>
          </div>
        </div>

        <div className="mt-4 rounded-xl border border-white/15 bg-white/10 px-3.5 py-2.5 text-xs">
          <span className="font-bold text-amber-200">{t.dashboard.recommendedLabel}: </span>
          <span dir="ltr" className="math-ltr font-semibold text-white">
            Skill {stats.recommendedSkill.id} — <MathText text={stats.recommendedSkill.title} /> (
            {stats.recommendedSkill.finalCount} Final Qs)
          </span>
        </div>
      </section>

      {/* Target Progress Scope Selector */}
      <section
        id="dashboard-target-bar"
        className="rounded-2xl border border-slate-200 bg-white px-4 py-3 shadow-sm dark:border-slate-800 dark:bg-slate-900"
      >
        <div className="flex flex-col gap-2.5 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-1.5 text-xs font-bold text-teal-800 dark:text-teal-300">
              <Target className="h-4 w-4 shrink-0" />
              <span>{t.dashboard.targetBarLabel}:</span>
            </div>
            <span
              dir="ltr"
              className="rounded-lg bg-teal-50 px-2 py-0.5 font-mono text-xs font-bold text-teal-900 dark:bg-teal-950/60 dark:text-teal-200"
            >
              {stats.targetTotal} {t.dashboard.targetQuestionsUnit}
            </span>
            {targetMode === 'last_x_finals' && stats.rangeLabel && (
              <span
                dir="ltr"
                className="rounded-lg bg-rose-50 px-2 py-0.5 font-mono text-[11px] font-bold text-rose-800 dark:bg-rose-950/50 dark:text-rose-200"
              >
                {stats.rangeLabel}
              </span>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex flex-wrap gap-1 rounded-xl border border-slate-200 bg-slate-50 p-1 dark:border-slate-700 dark:bg-slate-800">
              {(
                [
                  ['all', t.dashboard.targetAll],
                  ['finals', t.dashboard.targetFinals],
                  ['last_x_finals', t.dashboard.targetLastX],
                ] as const
              ).map(([mKey, mLabel]) => {
                const active = targetMode === mKey;
                return (
                  <button
                    key={mKey}
                    type="button"
                    data-dashboard-target={mKey}
                    onClick={() => setDashboardTarget(mKey)}
                    className={`rounded-lg px-2.5 py-1.5 text-xs font-bold transition ${
                      active
                        ? 'bg-teal-800 text-white shadow-sm'
                        : 'text-slate-700 hover:bg-white dark:text-slate-300 dark:hover:bg-slate-700'
                    }`}
                  >
                    {mLabel}
                  </button>
                );
              })}
            </div>

            {targetMode === 'last_x_finals' && (
              <div className="flex flex-wrap items-center gap-1.5">
                <div className="inline-flex items-center gap-1 rounded-xl border border-rose-200 bg-rose-50/70 p-1 dark:border-rose-900/60 dark:bg-rose-950/30">
                  {[3, 5, 8, 10, 15]
                    .filter((n) => n <= maxFinals)
                    .map((n) => {
                      const active = lastX === n;
                      return (
                        <button
                          key={n}
                          type="button"
                          data-last-finals-preset={n}
                          onClick={() => setDashboardTarget('last_x_finals', n)}
                          className={`rounded-lg px-2 py-1 font-mono text-xs font-bold transition ${
                            active
                              ? 'bg-rose-700 text-white shadow-sm'
                              : 'text-rose-900 hover:bg-white dark:text-rose-200 dark:hover:bg-slate-800'
                          }`}
                        >
                          {n}
                        </button>
                      );
                    })}
                </div>

                <div className="inline-flex items-center rounded-xl border border-slate-200 bg-slate-50 p-0.5 dark:border-slate-700 dark:bg-slate-800">
                  <button
                    type="button"
                    aria-label="Decrease finals"
                    onClick={() => setDashboardTarget('last_x_finals', Math.max(1, lastX - 1))}
                    className="rounded-lg p-1 text-slate-700 hover:bg-white dark:text-slate-200 dark:hover:bg-slate-700"
                  >
                    <Minus className="h-3.5 w-3.5" />
                  </button>
                  <input
                    type="number"
                    min={1}
                    max={maxFinals}
                    data-last-finals-input="true"
                    value={lastX}
                    onChange={(e) => {
                      const val = parseInt(e.target.value, 10);
                      if (!Number.isNaN(val)) {
                        setDashboardTarget('last_x_finals', val);
                      }
                    }}
                    className="w-11 bg-transparent text-center font-mono text-xs font-bold text-slate-900 focus:outline-none dark:text-white"
                  />
                  <button
                    type="button"
                    aria-label="Increase finals"
                    onClick={() =>
                      setDashboardTarget('last_x_finals', Math.min(maxFinals, lastX + 1))
                    }
                    className="rounded-lg p-1 text-slate-700 hover:bg-white dark:text-slate-200 dark:hover:bg-slate-700"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* 4 Readiness Progress Cards */}
      <section className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {[
          {
            label: primaryCardTitle,
            done: stats.targetMastered,
            tot: stats.targetTotal,
            barCls: 'bg-rose-700',
            textCls: 'text-rose-800 dark:text-rose-300',
          },
          {
            label: t.dashboard.mid1Ready,
            done: stats.countsByScope.mid1.mastered,
            tot: stats.countsByScope.mid1.total,
            barCls: 'bg-teal-700',
            textCls: 'text-teal-800 dark:text-teal-300',
          },
          {
            label: t.dashboard.mid2Ready,
            done: stats.countsByScope.mid2.mastered,
            tot: stats.countsByScope.mid2.total,
            barCls: 'bg-sky-700',
            textCls: 'text-sky-800 dark:text-sky-300',
          },
          {
            label: t.dashboard.appsReady,
            done: stats.countsByScope.apps.mastered,
            tot: stats.countsByScope.apps.total,
            barCls: 'bg-emerald-700',
            textCls: 'text-emerald-800 dark:text-emerald-300',
          },
        ].map((card) => {
          const p = pct(card.done, card.tot);
          return (
            <div
              key={card.label}
              className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900"
            >
              <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                {card.label}
              </div>
              <div className="mt-1.5 flex items-baseline justify-between">
                <span className={`text-2xl font-bold ${card.textCls}`}>{p}%</span>
                <span dir="ltr" className="font-mono text-xs text-slate-500 dark:text-slate-400">
                  {card.done} / {card.tot}
                </span>
              </div>
              <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                <div className={`h-full transition-all ${card.barCls}`} style={{ width: `${p}%` }} />
              </div>
            </div>
          );
        })}
      </section>

      {/* Streak + Quick Queues */}
      <section className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
        <div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300">
            <Flame className="h-6 w-6" />
          </div>
          <div>
            <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              {t.dashboard.streakTitle}
            </div>
            <div className="text-lg font-bold text-slate-900 dark:text-white">
              {state.streak.days} {t.dashboard.daysUnit}
            </div>
            <div className="text-[11px] text-slate-500">
              {t.dashboard.todaySolved}: {state.streak.dailyCount}
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={() => onOpenGlobalQueue('bookmarked')}
          className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4 text-start shadow-sm transition hover:border-amber-400 dark:border-slate-800 dark:bg-slate-900"
        >
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-600 dark:bg-amber-950/40 dark:text-amber-300">
            <Bookmark className="h-5 w-5" />
          </div>
          <div>
            <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              {t.dashboard.bookmarkedQs}
            </div>
            <div className="text-xl font-bold text-slate-900 dark:text-white">
              {stats.bookmarkedCount}
            </div>
          </div>
        </button>

        <button
          type="button"
          onClick={() => onOpenGlobalQueue('hardOrReview')}
          className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4 text-start shadow-sm transition hover:border-rose-400 dark:border-slate-800 dark:bg-slate-900"
        >
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-rose-50 text-rose-700 dark:bg-rose-950/40 dark:text-rose-300">
            <AlertTriangle className="h-5 w-5" />
          </div>
          <div>
            <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              {t.dashboard.hardReviewQs}
            </div>
            <div className="text-xl font-bold text-slate-900 dark:text-white">
              {stats.hardReviewCount}
            </div>
          </div>
        </button>

        <div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300">
            <CheckCircle2 className="h-5 w-5" />
          </div>
          <div>
            <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              {t.dashboard.masteredQs}
            </div>
            <div className="text-xl font-bold text-slate-900 dark:text-white">
              {stats.targetMastered}{' '}
              <span className="text-xs font-normal text-slate-400">/ {stats.targetTotal}</span>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={() =>
            document.getElementById('dashboard-notes')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
          }
          className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4 text-start shadow-sm transition hover:border-amber-400 dark:border-slate-800 dark:bg-slate-900"
        >
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-600 dark:bg-amber-950/40 dark:text-amber-300">
            <StickyNote className="h-5 w-5" />
          </div>
          <div>
            <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              {t.dashboard.myNotesCount}
            </div>
            <div className="text-xl font-bold text-slate-900 dark:text-white">
              {stats.notesCount}
            </div>
          </div>
        </button>
      </section>

      {/* Combined User Notes (Skills + Questions) */}
      <CombinedNotesCard dataset={dataset} onOpenSkill={onOpenSkill} />

      {/* Download PDFs Banner */}
      <section className="rounded-2xl border border-teal-200 bg-teal-50/70 p-4 dark:border-teal-900 dark:bg-teal-950/30">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div>
            <h2 className="text-sm font-bold text-teal-950 dark:text-teal-200">
              {t.dashboard.pdfBannerTitle}
            </h2>
            <p className="text-xs text-teal-800/80 dark:text-teal-300/80">
              {t.dashboard.pdfBannerDesc}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {dataset.meta.downloads.map((d) => (
              <a
                key={d.fileName}
                href={`${import.meta.env.BASE_URL}downloads/${d.fileName}`}
                download={d.fileName}
                className="flex max-w-full items-center gap-2 rounded-xl border border-teal-300 bg-white px-3 py-2 text-xs font-bold text-teal-900 shadow-sm hover:bg-teal-100/60 dark:border-teal-800 dark:bg-slate-900 dark:text-teal-200"
              >
                <Download className="h-4 w-4 shrink-0 text-rose-700 dark:text-rose-400" />
                <span dir="ltr" className="math-ltr truncate">
                  {d.srcName.includes('Final') ? 'Final Priority PDF' : 'Master Complete PDF'} ({d.pages}p · {d.sizeMb} MB)
                </span>
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* Final Exam Priority Tiers & Frequency Ranking Tables */}
      <FinalPriorityTables
        dataset={dataset}
        bySkillSolved={stats.bySkillSolved}
        bySkillTotal={stats.bySkillTotal}
        onOpenSkill={onOpenSkill}
        onPlayVideo={onPlayVideo}
      />

      {/* 25-Section Mastery Grid */}
      <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-5">
        <div className="mb-3">
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            {t.dashboard.sectionsGridTitle}
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">{t.dashboard.sectionsGridHint}</p>
        </div>

        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
          {dataset.sections.map((sec) => {
            const st = stats.bySection[sec.id] ?? { total: sec.totalQs, mastered: 0 };
            const p = pct(st.mastered, st.total);
            const prioCls =
              sec.priority === 'CRITICAL'
                ? 'bg-rose-100 text-rose-800 dark:bg-rose-950/60 dark:text-rose-300'
                : sec.priority === 'HIGH'
                  ? 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300'
                  : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300';

            return (
              <button
                key={sec.id}
                type="button"
                onClick={() => onOpenSkill(sec.skillIds[0], undefined, 'syllabus')}
                className="flex flex-col justify-between rounded-xl border border-slate-200 p-3 text-start transition hover:border-teal-600 hover:bg-slate-50 dark:border-slate-800 dark:hover:bg-slate-800/70"
              >
                <div>
                  <div className="mb-1 flex items-center justify-between gap-2 text-xs">
                    <span dir="ltr" className="font-mono font-bold text-teal-800 dark:text-teal-300">
                      Sec. {sec.id}
                    </span>
                    <span className={`rounded px-1.5 py-0.5 text-[10px] font-bold ${prioCls}`}>
                      {sec.priority}
                    </span>
                  </div>
                  <MathText
                    text={sec.title}
                    block
                    className="text-xs font-semibold text-slate-800 dark:text-slate-200 line-clamp-2"
                  />
                </div>

                <div className="mt-2.5">
                  <div className="mb-1 flex items-center justify-between text-[11px] text-slate-500">
                    <span dir="ltr">{sec.booklet}</span>
                    {st.total > 0 ? (
                      <span dir="ltr" className="font-mono font-semibold">
                        {st.mastered}/{st.total} ({p}%)
                      </span>
                    ) : (
                      <span className="text-[10px] text-slate-400">
                        {t.dashboard.noSectionQsInTarget}
                      </span>
                    )}
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                    <div className="h-full bg-teal-700 transition-all" style={{ width: `${p}%` }} />
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
};
