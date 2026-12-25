import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  CheckSquare,
  ExternalLink,
  Filter,
  ListTree,
  Maximize2,
  Menu,
  PlayCircle,
  Search,
  X,
} from 'lucide-react';
import type { MathDataset, Scope, SkillData, SkillStatus } from '../types';
import { getText } from '../i18n';
import { useProgressStore } from '../store/useProgressStore';
import { DisplayFormula, MathText } from '../components/MathText';
import { QuestionCard } from '../components/QuestionCard';
import { BuiltInVideoFrame } from '../components/BuiltInVideoPlayer';
import { useSavedWhiteboardIds } from '../utils/whiteboardStore';

type QFilter = 'all' | 'finalOnly' | 'recentOnly' | 'unsolved' | 'bookmarked' | 'hardOrReview';

interface StudyPageProps {
  dataset: MathDataset;
  selectedSkillId: string;
  onSelectSkill: (skillId: string) => void;
  globalQueueMode: 'bookmarked' | 'hardOrReview' | null;
  onClearGlobalQueue: () => void;
  focusQuestionId?: string | null;
  onPlayVideo?: (skill: SkillData) => void;
}

export const StudyPage: React.FC<StudyPageProps> = ({
  dataset,
  selectedSkillId,
  onSelectSkill,
  globalQueueMode,
  onClearGlobalQueue,
  focusQuestionId,
  onPlayVideo,
}) => {
  const {
    state,
    setStudyMode,
    setLastVisited,
    setSkillStatus,
    toggleChecklistItem,
    setSkillNote,
  } = useProgressStore();
  const t = getText(state.settings.lang);

  const [scopeFilter, setScopeFilter] = useState<'all' | Scope>('all');
  const [skillSearch, setSkillSearch] = useState('');
  const [qFilter, setQFilter] = useState<QFilter>('all');
  const [skillTab, setSkillTab] = useState<'formulas' | 'tariq' | 'video' | 'notes'>('formulas');
  const [inlineVideoOpen, setInlineVideoOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const savedBoardIds = useSavedWhiteboardIds();

  const studyMode = state.settings.studyMode;

  const activeSkill: SkillData = useMemo(() => {
    return dataset.skills.find((s) => s.id === selectedSkillId) ?? dataset.skills[0];
  }, [dataset.skills, selectedSkillId]);

  useEffect(() => {
    if (!globalQueueMode) {
      setLastVisited(activeSkill.id, focusQuestionId ?? null);
    }
  }, [activeSkill.id, focusQuestionId, globalQueueMode, setLastVisited]);

  useEffect(() => {
    if (focusQuestionId) {
      setTimeout(() => {
        document.getElementById(`q-${focusQuestionId}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }, 120);
    }
  }, [focusQuestionId, activeSkill.id]);

  useEffect(() => {
    setInlineVideoOpen(false);
  }, [activeSkill.id]);

  // Solved counts map
  const skillSolvedMap = useMemo(() => {
    const map: Record<string, number> = {};
    for (const q of dataset.questions) {
      if (state.questionProgress[q.id]?.status === 'mastered') {
        map[q.skillId] = (map[q.skillId] ?? 0) + 1;
      }
    }
    return map;
  }, [dataset.questions, state.questionProgress]);

  const matchesSkillFilter = (s: SkillData) => {
    if (scopeFilter !== 'all' && s.scope !== scopeFilter) return false;
    const q = skillSearch.trim().toLowerCase();
    if (!q) return true;
    return (
      s.id.toLowerCase().includes(q) ||
      s.section.toLowerCase().includes(q) ||
      s.title.toLowerCase().includes(q)
    );
  };

  // Filtered sidebar skill lists
  const priorityGrouped = useMemo(() => {
    const scoped = dataset.skills.filter(matchesSkillFilter);
    const tiers: { tier: number; title: string; items: SkillData[] }[] = [
      { tier: 1, title: `Tier 1 (≥ 5 Final Qs)`, items: [] },
      { tier: 2, title: `Tier 2 (3–4 Final Qs)`, items: [] },
      { tier: 3, title: `Tier 3 (2 Final Qs)`, items: [] },
      { tier: 4, title: `Tier 4 (1 Final Q)`, items: [] },
      { tier: 0, title: `Midterm Only (0 Final Qs)`, items: [] },
    ];
    for (const s of scoped) {
      const grp = tiers.find((g) => g.tier === s.finalTier)!;
      grp.items.push(s);
    }
    for (const grp of tiers) {
      if (grp.tier > 0) {
        grp.items.sort((a, b) => (a.finalRank ?? 999) - (b.finalRank ?? 999));
      }
    }
    return tiers.filter((g) => g.items.length > 0);
  }, [dataset.skills, scopeFilter, skillSearch]);

  const syllabusGrouped = useMemo(() => {
    return dataset.sections
      .filter((sec) => scopeFilter === 'all' || sec.scope === scopeFilter)
      .map((sec) => ({
        section: sec,
        items: sec.skillIds
          .map((id) => dataset.skills.find((s) => s.id === id)!)
          .filter((s) => Boolean(s) && matchesSkillFilter(s)),
      }))
      .filter((g) => g.items.length > 0);
  }, [dataset.sections, dataset.skills, scopeFilter, skillSearch]);

  // Questions to show (either global queue or current skill's questions)
  const visibleQuestions = useMemo(() => {
    if (globalQueueMode) {
      return dataset.questions.filter((q) => {
        const p = state.questionProgress[q.id];
        if (globalQueueMode === 'bookmarked') return Boolean(p?.bookmarked);
        return p?.status === 'hard' || p?.status === 'review';
      });
    }

    const base = dataset.questions.filter((q) => q.skillId === activeSkill.id);
    // In Priority mode, place newest Final questions first
    const ordered =
      studyMode === 'priority'
        ? [...base].sort((a, b) => {
            if (a.isFinal !== b.isFinal) return a.isFinal ? -1 : 1;
            return b.exam.localeCompare(a.exam);
          })
        : base;

    return ordered.filter((q) => {
      const p = state.questionProgress[q.id];
      const st = p?.status ?? 'unseen';
      if (qFilter === 'finalOnly') return q.isFinal;
      if (qFilter === 'recentOnly') return q.isRecentFinal;
      if (qFilter === 'unsolved') return st === 'unseen';
      if (qFilter === 'bookmarked') return Boolean(p?.bookmarked);
      if (qFilter === 'hardOrReview') return st === 'hard' || st === 'review';
      return true;
    });
  }, [dataset.questions, activeSkill.id, studyMode, qFilter, globalQueueMode, state.questionProgress]);

  const skillStatus: SkillStatus = state.skillStatus[activeSkill.id] ?? 'not_started';
  const checkedIndices = state.skillChecklist[activeSkill.id] ?? [];

  const renderSkillButton = (sk: SkillData) => {
    const isSelected = !globalQueueMode && sk.id === activeSkill.id;
    const solved = skillSolvedMap[sk.id] ?? 0;
    const st = state.skillStatus[sk.id];
    const dotCls =
      st === 'mastered' || solved >= sk.allCount
        ? 'bg-emerald-500'
        : st === 'in_progress' || solved > 0
          ? 'bg-amber-500'
          : 'bg-slate-300 dark:bg-slate-600';

    return (
      <button
        key={sk.id}
        type="button"
        onClick={() => {
          onClearGlobalQueue();
          onSelectSkill(sk.id);
          setDrawerOpen(false);
        }}
        className={`flex w-full items-start gap-2 rounded-xl px-2.5 py-2 text-start text-xs transition ${
          isSelected
            ? 'bg-teal-800 text-white shadow-sm'
            : 'hover:bg-slate-100 text-slate-800 dark:text-slate-200 dark:hover:bg-slate-800'
        }`}
      >
        <span className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${dotCls}`} />
        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-1">
            <span dir="ltr" className="font-mono font-bold">
              {sk.id}
            </span>
            <span
              dir="ltr"
              className={`font-mono text-[10px] ${
                isSelected ? 'text-teal-100' : 'text-slate-500 dark:text-slate-400'
              }`}
            >
              {solved}/{sk.allCount}
              {sk.finalCount > 0 ? ` · F:${sk.finalCount}` : ''}
            </span>
          </div>
          <MathText
            text={sk.title}
            block
            className={`mt-0.5 text-[11px] line-clamp-2 ${
              isSelected ? 'text-white/95' : 'text-slate-600 dark:text-slate-400'
            }`}
          />
        </div>
      </button>
    );
  };

  const sidebarContent = (
    <div className="space-y-3">
      {/* Mode Switch */}
      <div className="grid grid-cols-2 gap-1 rounded-xl bg-slate-100 p-1 text-xs dark:bg-slate-800">
        <button
          type="button"
          onClick={() => setStudyMode('priority')}
          className={`rounded-lg py-1.5 font-bold transition ${
            studyMode === 'priority'
              ? 'bg-rose-700 text-white shadow-sm'
              : 'text-slate-600 dark:text-slate-300'
          }`}
        >
          {t.study.modePriority}
        </button>
        <button
          type="button"
          onClick={() => setStudyMode('syllabus')}
          className={`rounded-lg py-1.5 font-bold transition ${
            studyMode === 'syllabus'
              ? 'bg-teal-800 text-white shadow-sm'
              : 'text-slate-600 dark:text-slate-300'
          }`}
        >
          {t.study.modeSyllabus}
        </button>
      </div>

      {/* Scope Filter Pills */}
      <div className="flex flex-wrap gap-1">
        {(['all', 'mid1', 'mid2', 'apps'] as const).map((sc) => (
          <button
            key={sc}
            type="button"
            onClick={() => setScopeFilter(sc)}
            className={`rounded-lg px-2 py-1 text-[11px] font-semibold transition ${
              scopeFilter === sc
                ? 'bg-teal-800 text-white'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300'
            }`}
          >
            {sc === 'all' ? t.study.allSkills : sc.toUpperCase()}
          </button>
        ))}
      </div>

      {/* Skill Search */}
      <div className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-1.5 dark:border-slate-700 dark:bg-slate-800">
        <Search className="h-3.5 w-3.5 shrink-0 text-slate-400" />
        <input
          value={skillSearch}
          onChange={(e) => setSkillSearch(e.target.value)}
          placeholder={t.study.skillsSearchPlaceholder}
          className="w-full bg-transparent text-xs outline-none dark:text-white"
        />
        {skillSearch && (
          <button
            type="button"
            onClick={() => setSkillSearch('')}
            className="text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        )}
      </div>

      {/* Skill List */}
      <div className="max-h-[64vh] space-y-3 overflow-y-auto pe-1">
        {(studyMode === 'priority' ? priorityGrouped.length : syllabusGrouped.length) === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-200 p-4 text-center text-xs text-slate-500 dark:border-slate-700">
            <div>{t.study.noSkillsMatch}</div>
            <button
              type="button"
              onClick={() => {
                setScopeFilter('all');
                setSkillSearch('');
              }}
              className="mt-2 rounded-lg bg-teal-800 px-3 py-1 font-bold text-white"
            >
              {t.study.resetSkillsFilter}
            </button>
          </div>
        ) : studyMode === 'priority'
          ? priorityGrouped.map((grp) => (
              <div key={grp.tier} className="space-y-1">
                <div
                  dir="ltr"
                  className="math-ltr sticky top-0 z-10 rounded bg-slate-100/95 px-2 py-1 text-[11px] font-bold text-rose-800 dark:bg-slate-800/95 dark:text-rose-300"
                >
                  {grp.title}
                </div>
                {grp.items.map(renderSkillButton)}
              </div>
            ))
          : syllabusGrouped.map(({ section, items }) => (
              <div key={section.id} className="space-y-1">
                <div
                  dir="ltr"
                  className="math-ltr sticky top-0 z-10 rounded bg-slate-100/95 px-2 py-1 text-[11px] font-bold text-teal-900 dark:bg-slate-800/95 dark:text-teal-300"
                >
                  Sec {section.id} ({section.booklet})
                </div>
                {items.map(renderSkillButton)}
              </div>
            ))}
      </div>
    </div>
  );

  return (
    <div className="flex flex-col gap-4 lg:flex-row">
      {/* Mobile Drawer Trigger */}
      <div className="flex items-center justify-between gap-2 lg:hidden">
        <button
          type="button"
          onClick={() => setDrawerOpen(true)}
          className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-slate-800 shadow-sm dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
        >
          <Menu className="h-4 w-4 text-teal-700" />
          <span>
            {t.study.skillsDrawer} ({activeSkill.id})
          </span>
        </button>

        <div className="flex gap-1 text-xs">
          <button
            type="button"
            onClick={() => setStudyMode(studyMode === 'priority' ? 'syllabus' : 'priority')}
            className="rounded-xl bg-rose-700 px-3 py-2 font-bold text-white"
          >
            {studyMode === 'priority' ? t.study.modePriority : t.study.modeSyllabus}
          </button>
        </div>
      </div>

      {/* Mobile Skill Drawer Modal */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="fixed inset-0 bg-slate-950/50" onClick={() => setDrawerOpen(false)} />
          <div className="relative z-10 h-full w-80 max-w-[88vw] overflow-y-auto bg-white p-4 shadow-2xl dark:bg-slate-900">
            <div className="mb-3 flex items-center justify-between">
              <span className="text-sm font-bold">{t.study.skillsDrawer}</span>
              <button type="button" onClick={() => setDrawerOpen(false)}>
                <X className="h-5 w-5" />
              </button>
            </div>
            {sidebarContent}
          </div>
        </div>
      )}

      {/* Desktop Sticky Skill Sidebar */}
      <aside className="hidden w-72 shrink-0 lg:block">
        <div className="sticky top-20 rounded-2xl border border-slate-200 bg-white p-3 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          {sidebarContent}
        </div>
      </aside>

      {/* Main Study Column */}
      <div className="min-w-0 flex-1 space-y-4">
        {globalQueueMode ? (
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-amber-300 bg-amber-50 px-4 py-3 dark:border-amber-800 dark:bg-amber-950/40">
            <div className="text-sm font-bold text-amber-950 dark:text-amber-200">
              {globalQueueMode === 'bookmarked'
                ? t.dashboard.bookmarkedQs
                : t.dashboard.hardReviewQs}{' '}
              ({visibleQuestions.length})
            </div>
            <button
              type="button"
              onClick={onClearGlobalQueue}
              className="rounded-lg bg-amber-800 px-3 py-1.5 text-xs font-bold text-white hover:bg-amber-900"
            >
              {activeSkill.id}
            </button>
          </div>
        ) : (
          /* Active Skill Card */
          <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
            {/* Skill Header */}
            <div className="border-b border-slate-200 bg-gradient-to-l from-teal-50/70 to-white p-4 dark:border-slate-800 dark:from-teal-950/30 dark:to-slate-900 sm:p-5">
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span dir="ltr" className="rounded-md bg-teal-800 px-2 py-0.5 font-mono font-bold text-white">
                  Skill {activeSkill.id}
                </span>
                <span dir="ltr" className="rounded-md bg-slate-200 px-2 py-0.5 font-mono font-semibold text-slate-800 dark:bg-slate-800 dark:text-slate-200">
                  Sec. {activeSkill.section} · {activeSkill.bookletRef}
                </span>
                {activeSkill.finalTier > 0 ? (
                  <span className="rounded-md bg-rose-100 px-2 py-0.5 font-bold text-rose-800 dark:bg-rose-950/60 dark:text-rose-300">
                    Tier {activeSkill.finalTier} · {activeSkill.finalCount} {t.study.finalAppearances}
                  </span>
                ) : (
                  <span className="rounded-md bg-slate-100 px-2 py-0.5 font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-400">
                    {t.study.midOnly}
                  </span>
                )}
              </div>

              <MathText
                text={activeSkill.title}
                block
                className="mt-2 text-lg font-bold text-slate-900 dark:text-white"
              />

              {activeSkill.videoUrl && (
                <div className="mt-3 space-y-2.5">
                  <div
                    data-skill-video={activeSkill.id}
                    className="flex flex-col gap-2 rounded-xl border border-rose-200/80 bg-white/95 px-3 py-2 text-xs shadow-sm dark:border-rose-900/60 dark:bg-slate-900/90 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="flex min-w-0 items-start gap-2.5 sm:items-center">
                      <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-rose-600 text-white sm:mt-0">
                        <PlayCircle className="h-4 w-4" />
                      </span>
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="font-bold text-rose-700 dark:text-rose-400">
                            The Organic Chemistry Tutor
                          </span>
                          {activeSkill.videoMatchType && (
                            <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                              {activeSkill.videoMatchType === 'exact'
                                ? t.study.videoMatchExact
                                : t.study.videoMatchTopic}
                            </span>
                          )}
                        </div>
                        {activeSkill.videoTitle && (
                          <div
                            dir="ltr"
                            className="math-ltr break-words font-medium text-slate-800 dark:text-slate-200"
                          >
                            {activeSkill.videoTitle}
                          </div>
                        )}
                      </div>
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        data-skill-video-toggle={activeSkill.id}
                        onClick={() => {
                          if (skillTab === 'video') {
                            setSkillTab('formulas');
                            setInlineVideoOpen(false);
                          } else {
                            setInlineVideoOpen((v) => !v);
                          }
                        }}
                        className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 font-bold transition ${
                          inlineVideoOpen || skillTab === 'video'
                            ? 'bg-slate-800 text-white dark:bg-slate-200 dark:text-slate-900'
                            : 'bg-rose-600 text-white hover:bg-rose-700'
                        }`}
                      >
                        <PlayCircle className="h-3.5 w-3.5" />
                        <span>
                          {inlineVideoOpen || skillTab === 'video'
                            ? t.study.videoHideBtn
                            : t.study.videoWatchBtn}
                        </span>
                      </button>
                      {onPlayVideo && (
                        <button
                          type="button"
                          onClick={() => onPlayVideo(activeSkill)}
                          title={t.study.videoPopoutBtn}
                          aria-label={t.study.videoPopoutBtn}
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2 py-1.5 font-semibold text-slate-700 transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                        >
                          <Maximize2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                      <a
                        href={activeSkill.videoUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        title="YouTube"
                        aria-label="YouTube"
                        className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-2 py-1.5 font-semibold text-rose-700 transition hover:bg-rose-100 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-300"
                      >
                        <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                    </div>
                  </div>
                  {inlineVideoOpen && skillTab !== 'video' && (
                    <BuiltInVideoFrame skill={activeSkill} lang={state.settings.lang} autoplay={true} />
                  )}
                </div>
              )}
            </div>

            {/* Skill Sub-Tabs */}
            <div className="flex flex-wrap border-b border-slate-200 bg-slate-50 px-3 pt-2 gap-1 dark:border-slate-800 dark:bg-slate-800/50">
              {(
                [
                  ['formulas', t.study.tabFormulas, <ListTree className="h-4 w-4" />],
                  ['tariq', t.study.tabTariq, <BookOpen className="h-4 w-4" />],
                  ['video', t.study.tabVideo, <PlayCircle className="h-4 w-4" />],
                  ['notes', t.study.tabNotes, <CheckSquare className="h-4 w-4" />],
                ] as const
              ).map(([tabKey, tabLbl, icon]) => (
                <button
                  key={tabKey}
                  type="button"
                  onClick={() => setSkillTab(tabKey)}
                  className={`flex items-center gap-1.5 rounded-t-xl px-3.5 py-2 text-xs font-bold transition ${
                    skillTab === tabKey
                      ? 'bg-white text-teal-900 shadow-sm dark:bg-slate-900 dark:text-teal-300'
                      : 'text-slate-600 hover:text-slate-900 dark:text-slate-400'
                  }`}
                >
                  {icon}
                  <span>{tabLbl}</span>
                </button>
              ))}
            </div>

            {/* Tab Content */}
            <div className="p-4 sm:p-5 space-y-4">
              {skillTab === 'formulas' && (
                <>
                  <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                    <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 dark:border-slate-800 dark:bg-slate-800/50">
                      <div className="mb-1 text-xs font-bold text-teal-800 dark:text-teal-300">
                        {t.study.whenToUse}
                      </div>
                      <MathText text={activeSkill.trigger} block className="text-sm text-slate-800 dark:text-slate-200" />
                    </div>
                    <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 dark:border-slate-800 dark:bg-slate-800/50">
                      <div className="mb-1 text-xs font-bold text-teal-800 dark:text-teal-300">
                        {t.study.strategyLabel}
                      </div>
                      <MathText text={activeSkill.strategy} block className="text-sm text-slate-800 dark:text-slate-200" />
                    </div>
                  </div>

                  <div>
                    <div className="mb-2 text-xs font-bold text-slate-600 dark:text-slate-300">
                      {t.study.coreFormulas}
                    </div>
                    <div className="space-y-2">
                      {activeSkill.formulas.map((f, i) => (
                        <DisplayFormula key={i} tex={f} />
                      ))}
                    </div>
                  </div>

                  {activeSkill.svgFile && (
                    <div className="flex justify-center rounded-xl border border-slate-200 bg-white p-3 dark:border-slate-700">
                      <img
                        src={`${import.meta.env.BASE_URL}figures/${activeSkill.svgFile}`}
                        alt={`Right triangle reference for ${activeSkill.id}`}
                        className="max-w-full h-auto"
                      />
                    </div>
                  )}
                </>
              )}

              {skillTab === 'tariq' && (
                <div className="space-y-3.5">
                  <div className="rounded-xl border border-sky-200 bg-sky-50/70 px-3.5 py-2.5 text-xs font-semibold text-sky-900 dark:border-sky-900 dark:bg-sky-950/40 dark:text-sky-200">
                    <div>{t.study.tariqRefLabel}:</div>
                    <div dir="ltr" className="math-ltr mt-0.5 font-mono">
                      {activeSkill.tariqRef}
                    </div>
                  </div>

                  <div>
                    <div className="mb-1.5 text-xs font-bold text-slate-700 dark:text-slate-200">
                      {t.study.beginnerIntroLabel}
                    </div>
                    <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 dark:border-slate-800 dark:bg-slate-800/50">
                      <MathText text={activeSkill.beginnerIntro} block className="text-sm text-slate-800 dark:text-slate-200" />
                    </div>
                  </div>

                  <div>
                    <div className="mb-1.5 text-xs font-bold text-slate-700 dark:text-slate-200">
                      {t.study.checklistLabel}
                    </div>
                    <div className="space-y-1.5">
                      {activeSkill.fullMarkChecklist.map((chk, idx) => {
                        const checked = checkedIndices.includes(idx);
                        return (
                          <label
                            key={idx}
                            className="flex cursor-pointer items-start gap-2.5 rounded-xl border border-slate-200 bg-white p-2.5 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900"
                          >
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={() => toggleChecklistItem(activeSkill.id, idx)}
                              className="mt-1 h-4 w-4 accent-teal-700"
                            />
                            <MathText
                              text={chk}
                              block
                              className={`flex-1 text-sm ${
                                checked
                                  ? 'line-through text-slate-400 dark:text-slate-500'
                                  : 'text-slate-800 dark:text-slate-200'
                              }`}
                            />
                          </label>
                        );
                      })}
                    </div>
                  </div>

                  <div className="rounded-xl border border-amber-300 bg-amber-50 p-3.5 dark:border-amber-800 dark:bg-amber-950/30">
                    <div className="mb-1 flex items-center gap-1.5 text-xs font-bold text-amber-900 dark:text-amber-300">
                      <AlertTriangle className="h-4 w-4" />
                      <span>{t.study.pitfallsLabel}</span>
                    </div>
                    <MathText text={activeSkill.commonPitfalls} block className="text-sm text-amber-950 dark:text-amber-200" />
                  </div>
                </div>
              )}

              {skillTab === 'video' && (
                <div className="space-y-3">
                  {activeSkill.videoUrl ? (
                    <BuiltInVideoFrame skill={activeSkill} lang={state.settings.lang} />
                  ) : (
                    <div className="rounded-xl border border-dashed border-slate-300 p-6 text-center text-xs text-slate-500">
                      {t.study.noSkillsMatch}
                    </div>
                  )}
                </div>
              )}

              {skillTab === 'notes' && (
                <div className="space-y-4">
                  <div>
                    <div className="mb-2 text-xs font-bold text-slate-700 dark:text-slate-200">
                      {t.study.skillStatusLabel}
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {(
                        [
                          ['not_started', t.study.statusNotStarted],
                          ['in_progress', t.study.statusInProgress],
                          ['mastered', t.study.statusMastered],
                        ] as const
                      ).map(([val, lbl]) => (
                        <button
                          key={val}
                          type="button"
                          onClick={() => setSkillStatus(activeSkill.id, val)}
                          className={`rounded-xl border px-3.5 py-2 text-xs font-bold transition ${
                            skillStatus === val
                              ? 'border-teal-800 bg-teal-800 text-white'
                              : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300'
                          }`}
                        >
                          {lbl}
                        </button>
                      ))}
                    </div>
                  </div>

                  <textarea
                    value={state.skillNotes[activeSkill.id] ?? ''}
                    onChange={(e) => setSkillNote(activeSkill.id, e.target.value)}
                    placeholder={t.study.skillNotesPlaceholder}
                    rows={4}
                    className="w-full rounded-xl border border-slate-300 bg-slate-50 p-3 text-sm outline-none focus:border-teal-600 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                  />
                </div>
              )}
            </div>
          </section>
        )}

        {/* Question Filter Bar */}
        {!globalQueueMode && (
          <div className="flex flex-wrap items-center gap-1.5 rounded-2xl border border-slate-200 bg-white px-3.5 py-2.5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <Filter className="h-4 w-4 text-teal-700 dark:text-teal-400" />
            {(
              [
                ['all', t.study.filters.all],
                ['finalOnly', t.study.filters.finalOnly],
                ['recentOnly', t.study.filters.recentOnly],
                ['unsolved', t.study.filters.unsolved],
                ['bookmarked', t.study.filters.bookmarked],
                ['hardOrReview', t.study.filters.hardOrReview],
              ] as const
            ).map(([k, lbl]) => (
              <button
                key={k}
                type="button"
                onClick={() => setQFilter(k)}
                className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
                  qFilter === k
                    ? 'bg-teal-800 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300'
                }`}
              >
                {lbl}
              </button>
            ))}
            <span dir="ltr" className="ms-auto font-mono text-xs text-slate-500">
              {visibleQuestions.length} Qs
            </span>
          </div>
        )}

        {/* Question Cards */}
        <div className="space-y-4">
          {visibleQuestions.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white py-10 text-center text-sm text-slate-500 dark:border-slate-700 dark:bg-slate-900">
              {t.study.noQuestionsMatch}
            </div>
          ) : (
            visibleQuestions.map((q, idx) => (
              <QuestionCard
                key={q.id}
                question={q}
                indexLabel={`Q${idx + 1}`}
                skillTitle={dataset.skills.find((s) => s.id === q.skillId)?.title}
                hideSkillBadge={Boolean(globalQueueMode)}
                hasSavedBoard={savedBoardIds.has(q.id)}
                onOpenSkill={(sid) => {
                  onClearGlobalQueue();
                  onSelectSkill(sid);
                }}
              />
            ))
          )}
        </div>
      </div>
    </div>
  );
};
