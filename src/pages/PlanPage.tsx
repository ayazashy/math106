import React, { useMemo, useState } from 'react';
import { Calendar, CheckCircle2, PlayCircle, Plus, RefreshCw, SkipForward, Trash2 } from 'lucide-react';
import type { MathDataset, SkillData } from '../types';
import { getText } from '../i18n';
import { useProgressStore } from '../store/useProgressStore';
import { addDaysIso, generateAutoPlan, todayIsoDate } from '../utils/planGenerator';
import { MathText } from '../components/MathText';

interface PlanPageProps {
  dataset: MathDataset;
  onOpenSkill: (skillId: string) => void;
  onPlayVideo?: (skill: SkillData) => void;
}

export const PlanPage: React.FC<PlanPageProps> = ({ dataset, onOpenSkill, onPlayVideo }) => {
  const {
    state,
    setAutoPlan,
    togglePlanDaySkill,
    shiftUnfinishedPlanDays,
    createCustomList,
    toggleCustomListSkill,
    deleteCustomList,
  } = useProgressStore();
  const t = getText(state.settings.lang);

  const [subTab, setSubTab] = useState<'auto' | 'custom'>('auto');
  const [target, setTarget] = useState<'final' | 'mid1' | 'mid2'>(
    state.studyPlan.autoPlan?.target ?? 'final',
  );
  const [examDate, setExamDate] = useState<string>(
    state.studyPlan.autoPlan?.examDate ?? addDaysIso(todayIsoDate(), 13),
  );

  // Custom list creator state
  const [newListName, setNewListName] = useState('');
  const [pickedSkills, setPickedSkills] = useState<string[]>([]);
  const [skillFilterText, setSkillFilterText] = useState('');

  const skillById = useMemo(() => {
    const m = new Map(dataset.skills.map((s) => [s.id, s]));
    return m;
  }, [dataset.skills]);

  const autoPlan = state.studyPlan.autoPlan;

  const autoPlanStats = useMemo(() => {
    if (!autoPlan) return { total: 0, done: 0 };
    let total = 0;
    let done = 0;
    for (const d of autoPlan.days) {
      total += d.skillIds.length;
      done += d.completedSkillIds.length;
    }
    return { total, done };
  }, [autoPlan]);

  const handleGenerate = () => {
    const plan = generateAutoPlan(target, examDate, dataset.skills);
    setAutoPlan(plan);
  };

  const filteredCatalog = useMemo(() => {
    const q = skillFilterText.trim().toLowerCase();
    if (!q) return dataset.skills;
    return dataset.skills.filter(
      (s) =>
        s.id.toLowerCase().includes(q) ||
        s.title.toLowerCase().includes(q) ||
        s.section.toLowerCase().includes(q),
    );
  }, [dataset.skills, skillFilterText]);

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-5">
        <h1 className="text-lg font-bold text-slate-900 dark:text-white">{t.plan.title}</h1>
        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{t.plan.subtitle}</p>

        <div className="mt-4 inline-flex rounded-xl bg-slate-100 p-1 text-xs dark:bg-slate-800">
          <button
            type="button"
            onClick={() => setSubTab('auto')}
            className={`rounded-lg px-4 py-1.5 font-bold transition ${
              subTab === 'auto'
                ? 'bg-teal-800 text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-300'
            }`}
          >
            {t.plan.autoTab}
          </button>
          <button
            type="button"
            onClick={() => setSubTab('custom')}
            className={`rounded-lg px-4 py-1.5 font-bold transition ${
              subTab === 'custom'
                ? 'bg-teal-800 text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-300'
            }`}
          >
            {t.plan.customTab} ({state.studyPlan.customLists.length})
          </button>
        </div>
      </div>

      {subTab === 'auto' ? (
        <div className="space-y-4">
          {/* Generator Form */}
          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-5">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-bold text-slate-700 dark:text-slate-200">
                  {t.plan.targetExam}
                </label>
                <select
                  value={target}
                  onChange={(e) => setTarget(e.target.value as 'final' | 'mid1' | 'mid2')}
                  className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
                >
                  <option value="final">{t.plan.targetFinal}</option>
                  <option value="mid1">{t.plan.targetMid1}</option>
                  <option value="mid2">{t.plan.targetMid2}</option>
                </select>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-bold text-slate-700 dark:text-slate-200">
                  {t.plan.examDate}
                </label>
                <input
                  type="date"
                  min={todayIsoDate()}
                  value={examDate}
                  onChange={(e) => setExamDate(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
                />
                <div className="mt-2 flex flex-wrap items-center gap-1.5 text-[11px]">
                  <span className="text-slate-500">{t.plan.quickDays}</span>
                  {[7, 14, 21, 30].map((days) => (
                    <button
                      key={days}
                      type="button"
                      onClick={() => setExamDate(addDaysIso(todayIsoDate(), days - 1))}
                      className="rounded-lg border border-slate-200 bg-slate-100 px-2 py-0.5 font-semibold text-slate-700 hover:bg-teal-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
                    >
                      {days}d
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="mt-4 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={handleGenerate}
                className="flex items-center gap-2 rounded-xl bg-teal-800 px-4 py-2 text-xs font-bold text-white hover:bg-teal-900"
              >
                <RefreshCw className="h-4 w-4" />
                <span>{autoPlan ? t.plan.regenerateBtn : t.plan.generateBtn}</span>
              </button>

              {autoPlan && autoPlan.days.length > 1 && (
                <button
                  type="button"
                  onClick={shiftUnfinishedPlanDays}
                  className="flex items-center gap-2 rounded-xl border border-amber-400 bg-amber-50 px-4 py-2 text-xs font-bold text-amber-900 hover:bg-amber-100 dark:border-amber-700 dark:bg-amber-950/40 dark:text-amber-200"
                >
                  <SkipForward className="h-4 w-4" />
                  <span>{t.plan.shiftBtn}</span>
                </button>
              )}
            </div>
          </div>

          {/* Generated Schedule */}
          {!autoPlan ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500 dark:border-slate-700 dark:bg-slate-900">
              {t.plan.noAutoPlan}
            </div>
          ) : (
            <div className="space-y-3">
              <div className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white px-4 py-3 dark:border-slate-800 dark:bg-slate-900">
                <div className="flex items-center gap-2 text-sm font-bold text-teal-900 dark:text-teal-300">
                  <Calendar className="h-4 w-4" />
                  <span>
                    {autoPlan.days.length} {t.plan.dayLabel} ({autoPlan.startDate} → {autoPlan.examDate})
                  </span>
                </div>
                <div dir="ltr" className="font-mono text-xs font-bold text-emerald-700 dark:text-emerald-300">
                  {autoPlanStats.done}/{autoPlanStats.total} (
                  {autoPlanStats.total > 0
                    ? Math.round((100 * autoPlanStats.done) / autoPlanStats.total)
                    : 0}
                  %)
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                {autoPlan.days.map((day) => {
                  const dayDone = day.completedSkillIds.length >= day.skillIds.length && day.skillIds.length > 0;
                  return (
                    <div
                      key={day.dayIndex}
                      className={`rounded-2xl border p-4 shadow-sm ${
                        day.isReviewDay
                          ? 'border-amber-300 bg-amber-50/40 dark:border-amber-800 dark:bg-amber-950/20'
                          : dayDone
                            ? 'border-emerald-300 bg-emerald-50/30 dark:border-emerald-800 dark:bg-emerald-950/20'
                            : 'border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900'
                      }`}
                    >
                      <div className="mb-2.5 flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="rounded-lg bg-teal-800 px-2 py-0.5 text-xs font-bold text-white">
                            {t.plan.dayLabel} {day.dayIndex}
                          </span>
                          <span dir="ltr" className="font-mono text-xs text-slate-500">
                            {day.date}
                          </span>
                          {day.isReviewDay && (
                            <span className="rounded bg-amber-200 px-2 py-0.5 text-[10px] font-bold text-amber-950">
                              {t.plan.reviewDayBadge}
                            </span>
                          )}
                        </div>
                        <span dir="ltr" className="font-mono text-xs font-bold text-slate-600 dark:text-slate-300">
                          {day.completedSkillIds.length}/{day.skillIds.length}
                        </span>
                      </div>

                      <div className="space-y-1.5">
                        {day.skillIds.map((sid) => {
                          const sk = skillById.get(sid);
                          if (!sk) return null;
                          const done = day.completedSkillIds.includes(sid);
                          return (
                            <div
                              key={sid}
                              className="flex items-center justify-between gap-2 rounded-xl border border-slate-200/80 bg-white/80 px-2.5 py-2 text-xs dark:border-slate-800 dark:bg-slate-900/80"
                            >
                              <label className="flex min-w-0 flex-1 cursor-pointer items-center gap-2">
                                <input
                                  type="checkbox"
                                  checked={done}
                                  onChange={() => togglePlanDaySkill(day.dayIndex, sid)}
                                  className="h-4 w-4 shrink-0 accent-teal-700"
                                />
                                <div dir="ltr" className={`math-ltr min-w-0 flex-1 truncate ${done ? 'line-through text-slate-400' : ''}`}>
                                  <strong className="mr-1 font-mono text-teal-800 dark:text-teal-300">
                                    {sk.id}
                                  </strong>
                                  <MathText text={sk.title} />
                                </div>
                              </label>
                              <div className="flex shrink-0 items-center gap-1.5">
                                {sk.videoUrl && onPlayVideo && (
                                  <button
                                    type="button"
                                    onClick={() => onPlayVideo(sk)}
                                    title={`${sk.videoTitle ?? ''} - The Organic Chemistry Tutor`}
                                    aria-label={`${sk.videoTitle ?? sk.id} - The Organic Chemistry Tutor`}
                                    className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-300"
                                  >
                                    <PlayCircle className="h-3.5 w-3.5" />
                                  </button>
                                )}
                                <button
                                  type="button"
                                  onClick={() => onOpenSkill(sk.id)}
                                  className="shrink-0 rounded-lg bg-slate-100 px-2 py-1 font-bold text-teal-800 hover:bg-teal-100 dark:bg-slate-800 dark:text-teal-300"
                                >
                                  {t.plan.openSkill}
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      ) : (
        /* Custom Study Lists Tab */
        <div className="space-y-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-5 space-y-3">
            <div className="flex flex-col gap-2 sm:flex-row">
              <input
                value={newListName}
                onChange={(e) => setNewListName(e.target.value)}
                placeholder={t.plan.newListNamePlaceholder}
                className="flex-1 rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-sm outline-none focus:border-teal-600 dark:border-slate-700 dark:bg-slate-800"
              />
              <button
                type="button"
                disabled={!newListName.trim() || pickedSkills.length === 0}
                onClick={() => {
                  createCustomList(newListName, pickedSkills);
                  setNewListName('');
                  setPickedSkills([]);
                }}
                className="flex items-center justify-center gap-1.5 rounded-xl bg-teal-800 px-4 py-2 text-xs font-bold text-white hover:bg-teal-900 disabled:opacity-40"
              >
                <Plus className="h-4 w-4" />
                <span>
                  {t.plan.createListBtn} ({pickedSkills.length})
                </span>
              </button>
            </div>

            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold text-slate-600 dark:text-slate-300">
                {t.plan.selectSkillsPrompt}
              </span>
              <input
                value={skillFilterText}
                onChange={(e) => setSkillFilterText(e.target.value)}
                placeholder="Filter skills (e.g. 7.3, polar)..."
                className="w-56 rounded-lg border border-slate-300 bg-slate-50 px-2.5 py-1 text-xs dark:border-slate-700 dark:bg-slate-800"
              />
            </div>

            <div className="max-h-52 grid grid-cols-1 gap-1.5 overflow-y-auto rounded-xl border border-slate-200 p-2 dark:border-slate-800 sm:grid-cols-2">
              {filteredCatalog.map((sk) => {
                const picked = pickedSkills.includes(sk.id);
                return (
                  <label
                    key={sk.id}
                    className={`flex cursor-pointer items-center gap-2 rounded-lg px-2 py-1.5 text-xs ${
                      picked ? 'bg-teal-50 dark:bg-teal-950/40' : 'hover:bg-slate-50 dark:hover:bg-slate-800'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={picked}
                      onChange={() =>
                        setPickedSkills((prev) =>
                          prev.includes(sk.id) ? prev.filter((x) => x !== sk.id) : [...prev, sk.id],
                        )
                      }
                      className="accent-teal-700"
                    />
                    <span dir="ltr" className="math-ltr truncate">
                      <strong className="mr-1 font-mono">{sk.id}</strong>
                      <MathText text={sk.title} />
                    </span>
                  </label>
                );
              })}
            </div>
          </div>

          {state.studyPlan.customLists.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500 dark:border-slate-700 dark:bg-slate-900">
              {t.plan.emptyCustomLists}
            </div>
          ) : (
            <div className="space-y-3">
              {state.studyPlan.customLists.map((lst) => (
                <div
                  key={lst.id}
                  className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900"
                >
                  <div className="mb-3 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="h-4 w-4 text-teal-700" />
                      <h3 className="text-sm font-bold text-slate-900 dark:text-white">{lst.name}</h3>
                      <span dir="ltr" className="font-mono text-xs text-slate-500">
                        {lst.completedSkillIds.length}/{lst.skillIds.length}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => deleteCustomList(lst.id)}
                      className="flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      <span>{t.plan.deleteList}</span>
                    </button>
                  </div>

                  <div className="space-y-1.5">
                    {lst.skillIds.map((sid) => {
                      const sk = skillById.get(sid);
                      if (!sk) return null;
                      const done = lst.completedSkillIds.includes(sid);
                      return (
                        <div
                          key={sid}
                          className="flex items-center justify-between gap-2 rounded-xl border border-slate-200 px-3 py-2 text-xs dark:border-slate-800"
                        >
                          <label className="flex min-w-0 flex-1 cursor-pointer items-center gap-2">
                            <input
                              type="checkbox"
                              checked={done}
                              onChange={() => toggleCustomListSkill(lst.id, sid)}
                              className="accent-teal-700"
                            />
                            <span dir="ltr" className={`math-ltr truncate ${done ? 'line-through text-slate-400' : ''}`}>
                              <strong className="mr-1 font-mono text-teal-800 dark:text-teal-300">
                                {sk.id}
                              </strong>
                              <MathText text={sk.title} />
                            </span>
                          </label>
                          <div className="flex shrink-0 items-center gap-1.5">
                            {sk.videoUrl && onPlayVideo && (
                              <button
                                type="button"
                                onClick={() => onPlayVideo(sk)}
                                title={`${sk.videoTitle ?? ''} - The Organic Chemistry Tutor`}
                                aria-label={`${sk.videoTitle ?? sk.id} - The Organic Chemistry Tutor`}
                                className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-300"
                              >
                                <PlayCircle className="h-3.5 w-3.5" />
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => onOpenSkill(sk.id)}
                              className="rounded-lg bg-slate-100 px-2.5 py-1 font-bold text-teal-800 hover:bg-teal-100 dark:bg-slate-800 dark:text-teal-300"
                            >
                              {t.plan.openSkill}
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
