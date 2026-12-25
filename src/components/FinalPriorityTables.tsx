import React, { useMemo, useState } from 'react';
import { Award, PlayCircle, Search } from 'lucide-react';
import type { MathDataset, Scope, SkillData } from '../types';
import { getText } from '../i18n';
import { useProgressStore } from '../store/useProgressStore';
import { MathText } from './MathText';

interface FinalPriorityTablesProps {
  dataset: MathDataset;
  bySkillSolved: Record<string, number>;
  bySkillTotal?: Record<string, number>;
  onOpenSkill: (skillId: string, questionId?: string, modeOverride?: 'priority' | 'syllabus') => void;
  onPlayVideo?: (skill: SkillData) => void;
}

type TierFilter = 'all_final' | 1 | 2 | 3 | 4 | 0;

export const FinalPriorityTables: React.FC<FinalPriorityTablesProps> = ({
  dataset,
  bySkillSolved,
  bySkillTotal,
  onOpenSkill,
  onPlayVideo,
}) => {
  const { state } = useProgressStore();
  const t = getText(state.settings.lang);
  const fp = t.finalPriority;

  const [tierFilter, setTierFilter] = useState<TierFilter>('all_final');
  const [scopeFilter, setScopeFilter] = useState<'all' | Scope>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const scopeBreakdown = useMemo(() => {
    const defs: { scope: Scope; label: string; secRange: string }[] = [
      { scope: 'mid1', label: fp.scopeMid1, secRange: '4.1 – 6.8' },
      { scope: 'mid2', label: fp.scopeMid2, secRange: '6.9 – 7.7' },
      { scope: 'apps', label: fp.scopeApps, secRange: '5.1 – 9.4' },
    ];
    const totalFinals = dataset.meta.totalFinalQuestions || 267;
    return defs.map((d) => {
      const sks = dataset.skills.filter((s) => s.scope === d.scope && s.finalCount > 0);
      const qSum = sks.reduce((acc, s) => acc + s.finalCount, 0);
      return {
        ...d,
        skillsCount: sks.length,
        finalQs: qSum,
        sharePct: ((100 * qSum) / totalFinals).toFixed(1),
      };
    });
  }, [dataset.skills, dataset.meta.totalFinalQuestions, fp]);

  const tierRoadmap = useMemo(() => {
    const defs: { tier: 1 | 2 | 3 | 4; name: string; rule: string; badgeCls: string }[] = [
      {
        tier: 1,
        name: 'TIER 1',
        rule: fp.ruleTier1,
        badgeCls: 'bg-rose-100 text-rose-800 dark:bg-rose-950/60 dark:text-rose-300',
      },
      {
        tier: 2,
        name: 'TIER 2',
        rule: fp.ruleTier2,
        badgeCls: 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300',
      },
      {
        tier: 3,
        name: 'TIER 3',
        rule: fp.ruleTier3,
        badgeCls: 'bg-teal-100 text-teal-800 dark:bg-teal-950/60 dark:text-teal-300',
      },
      {
        tier: 4,
        name: 'TIER 4',
        rule: fp.ruleTier4,
        badgeCls: 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300',
      },
    ];
    const totalFinals = dataset.meta.totalFinalQuestions || 267;
    let cum = 0;
    return defs.map((d) => {
      const sks = dataset.skills.filter((s) => s.finalTier === d.tier);
      const qSum = sks.reduce((acc, s) => acc + s.finalCount, 0);
      cum += qSum;
      return {
        ...d,
        skillsCount: sks.length,
        finalQs: qSum,
        cumPct: ((100 * cum) / totalFinals).toFixed(1),
      };
    });
  }, [dataset.skills, dataset.meta.totalFinalQuestions, fp]);

  const rankedRows = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const filtered = dataset.skills.filter((s) => {
      if (tierFilter === 'all_final' && s.finalCount === 0) return false;
      if (typeof tierFilter === 'number' && s.finalTier !== tierFilter) return false;
      if (scopeFilter !== 'all' && s.scope !== scopeFilter) return false;
      if (q) {
        return (
          s.id.toLowerCase().includes(q) ||
          s.section.toLowerCase().includes(q) ||
          s.title.toLowerCase().includes(q)
        );
      }
      return true;
    });
    return [...filtered].sort((a, b) => {
      const ra = a.finalRank ?? 9999;
      const rb = b.finalRank ?? 9999;
      if (ra !== rb) return ra - rb;
      return a.id.localeCompare(b.id);
    });
  }, [dataset.skills, tierFilter, scopeFilter, searchQuery]);

  const scopeBadge = (sc: Scope) => {
    if (sc === 'mid1') return fp.scopeMid1Short;
    if (sc === 'mid2') return fp.scopeMid2Short;
    return fp.scopeAppsShort;
  };

  const tierBadgeCls = (tier: number) => {
    if (tier === 1) return 'bg-rose-100 text-rose-800 dark:bg-rose-950/60 dark:text-rose-300';
    if (tier === 2) return 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300';
    if (tier === 3) return 'bg-teal-100 text-teal-800 dark:bg-teal-950/60 dark:text-teal-300';
    if (tier === 4) return 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300';
    return 'bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400';
  };

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-5 space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h2 className="flex items-center gap-2 text-base font-bold text-rose-900 dark:text-rose-300">
            <Award className="h-5 w-5 shrink-0" />
            <span>{fp.sectionTitle}</span>
          </h2>
          <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-400">{fp.sectionDesc}</p>
        </div>
      </div>

      {/* Table 1 & Table 2 Side-by-Side on Desktop */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {/* 1. Scope Breakdown */}
        <div className="rounded-xl border border-slate-200 p-3 dark:border-slate-800">
          <h3 className="mb-2 text-xs font-bold text-slate-800 dark:text-slate-200">
            {fp.scopeTableTitle}
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full text-xs border-collapse">
              <thead>
                <tr className="bg-rose-900 text-white">
                  <th className="px-2.5 py-2 text-start">{fp.colScope}</th>
                  <th className="px-2 py-2 text-center">{fp.colSecs}</th>
                  <th className="px-2 py-2 text-center">{fp.colFinalQs}</th>
                  <th className="px-2 py-2 text-center">{fp.colShare}</th>
                  <th className="px-2 py-2 text-center">{fp.colSkills}</th>
                </tr>
              </thead>
              <tbody>
                {scopeBreakdown.map((row) => (
                  <tr
                    key={row.scope}
                    className="border-b border-slate-200 dark:border-slate-800 even:bg-slate-50/70 dark:even:bg-slate-800/30"
                  >
                    <td className="px-2.5 py-2 font-bold text-slate-800 dark:text-slate-200">
                      {row.label}
                    </td>
                    <td dir="ltr" className="px-2 py-2 text-center font-mono">
                      {row.secRange}
                    </td>
                    <td dir="ltr" className="px-2 py-2 text-center font-mono font-bold">
                      {row.finalQs}
                    </td>
                    <td dir="ltr" className="px-2 py-2 text-center font-mono">
                      {row.sharePct}%
                    </td>
                    <td dir="ltr" className="px-2 py-2 text-center font-mono">
                      {row.skillsCount}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* 2. Priority Tier Roadmap */}
        <div className="rounded-xl border border-slate-200 p-3 dark:border-slate-800">
          <h3 className="mb-2 text-xs font-bold text-slate-800 dark:text-slate-200">
            {fp.tierTableTitle}
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full text-xs border-collapse">
              <thead>
                <tr className="bg-rose-900 text-white">
                  <th className="px-2.5 py-2 text-start">{fp.colTier}</th>
                  <th className="px-2 py-2 text-start">{fp.colRule}</th>
                  <th className="px-2 py-2 text-center">{fp.colSkills}</th>
                  <th className="px-2 py-2 text-center">{fp.colFinalQs}</th>
                  <th className="px-2 py-2 text-center">{fp.colCumShare}</th>
                </tr>
              </thead>
              <tbody>
                {tierRoadmap.map((row) => (
                  <tr
                    key={row.tier}
                    onClick={() => setTierFilter(row.tier)}
                    className="cursor-pointer border-b border-slate-200 transition hover:bg-rose-50/60 dark:border-slate-800 dark:hover:bg-rose-950/20"
                  >
                    <td className="px-2.5 py-2">
                      <span className={`rounded px-1.5 py-0.5 text-[11px] font-bold ${row.badgeCls}`}>
                        {row.name}
                      </span>
                    </td>
                    <td className="px-2 py-2 text-slate-700 dark:text-slate-300">{row.rule}</td>
                    <td dir="ltr" className="px-2 py-2 text-center font-mono">
                      {row.skillsCount}
                    </td>
                    <td dir="ltr" className="px-2 py-2 text-center font-mono font-bold">
                      {row.finalQs}
                    </td>
                    <td dir="ltr" className="px-2 py-2 text-center font-mono font-bold text-rose-800 dark:text-rose-300">
                      {row.cumPct}%
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* 3. Master Final-Exam Skill Ranking (All 88 Final Skills) */}
      <div className="space-y-3">
        <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">
            {fp.rankingTitle} ({rankedRows.length})
          </h3>

          <div className="flex items-center gap-2 rounded-xl border border-slate-300 bg-slate-50 px-3 py-1.5 dark:border-slate-700 dark:bg-slate-800 sm:w-64">
            <Search className="h-3.5 w-3.5 text-slate-500" />
            <input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={fp.searchPlaceholder}
              className="w-full bg-transparent text-xs outline-none dark:text-white"
            />
          </div>
        </div>

        {/* Tier & Scope Filter Pills */}
        <div className="flex flex-wrap items-center gap-1.5 text-xs">
          {(
            [
              ['all_final', fp.filterAllFinal],
              [1, 'Tier 1 (18)'],
              [2, 'Tier 2 (18)'],
              [3, 'Tier 3 (27)'],
              [4, 'Tier 4 (25)'],
              [0, fp.filterMidOnly],
            ] as const
          ).map(([val, lbl]) => (
            <button
              key={String(val)}
              type="button"
              onClick={() => setTierFilter(val)}
              className={`rounded-lg px-2.5 py-1 font-bold transition ${
                tierFilter === val
                  ? 'bg-rose-800 text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300'
              }`}
            >
              {lbl}
            </button>
          ))}

          <span className="mx-1 text-slate-300 dark:text-slate-700">|</span>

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

        <div className="max-h-[460px] overflow-auto rounded-xl border border-slate-200 dark:border-slate-800">
          <table className="w-full text-xs border-collapse">
            <thead className="sticky top-0 z-10 bg-rose-900 text-white">
              <tr>
                <th className="px-2.5 py-2 text-center">#</th>
                <th className="px-2 py-2 text-center">{fp.colTier}</th>
                <th className="px-2 py-2 text-start">{fp.colSkillId}</th>
                <th className="px-2 py-2 text-start">{fp.colScope}</th>
                <th className="px-2 py-2 text-center">{fp.colSecs}</th>
                <th className="px-2.5 py-2 text-start">{fp.colSkillName}</th>
                <th className="px-2 py-2 text-center">{fp.colAllFinals}</th>
                <th className="px-2 py-2 text-center">{fp.colRecentFinals}</th>
                <th className="px-2 py-2 text-center">{fp.colProgress}</th>
                <th className="px-2 py-2 text-center"></th>
              </tr>
            </thead>
            <tbody>
              {rankedRows.map((sk) => {
                const solved = bySkillSolved[sk.id] ?? 0;
                const targetTot = bySkillTotal ? (bySkillTotal[sk.id] ?? 0) : sk.allCount;
                return (
                  <tr
                    key={sk.id}
                    className="border-b border-slate-200 hover:bg-slate-50 dark:border-slate-800 dark:hover:bg-slate-800/60"
                  >
                    <td dir="ltr" className="px-2.5 py-2 text-center font-mono text-slate-500">
                      {sk.finalRank ?? '—'}
                    </td>
                    <td className="px-2 py-2 text-center">
                      <span className={`inline-block whitespace-nowrap rounded px-1.5 py-0.5 text-[10px] font-bold ${tierBadgeCls(sk.finalTier)}`}>
                        {sk.finalTier > 0 ? `TIER ${sk.finalTier}` : 'MID'}
                      </span>
                    </td>
                    <td dir="ltr" className="px-2 py-2 font-mono font-bold text-teal-800 dark:text-teal-300">
                      {sk.id}
                    </td>
                    <td className="px-2 py-2 whitespace-nowrap text-slate-600 dark:text-slate-300">
                      {scopeBadge(sk.scope)}
                    </td>
                    <td dir="ltr" className="px-2 py-2 text-center font-mono">
                      {sk.section}
                    </td>
                    <td className="min-w-[210px] px-2.5 py-2">
                      <MathText text={sk.title} block className="text-xs font-medium text-slate-900 dark:text-slate-100" />
                    </td>
                    <td dir="ltr" className="px-2 py-2 text-center whitespace-nowrap font-mono">
                      <strong className="text-rose-800 dark:text-rose-300">{sk.finalCount}</strong>{' '}
                      <span className="text-slate-500">({sk.distinctFinals}/21)</span>
                    </td>
                    <td dir="ltr" className="px-2 py-2 text-center whitespace-nowrap font-mono">
                      <strong>{sk.recentCount}</strong>{' '}
                      <span className="text-slate-500">({sk.distinctRecent}/8)</span>
                    </td>
                    <td dir="ltr" className="px-2 py-2 text-center whitespace-nowrap font-mono text-emerald-700 dark:text-emerald-300">
                      {targetTot > 0 ? `${solved}/${targetTot}` : '—'}
                    </td>
                    <td className="px-2 py-2 text-center">
                      <div className="inline-flex items-center gap-1.5">
                        {sk.videoUrl && onPlayVideo && (
                          <button
                            type="button"
                            onClick={() => onPlayVideo(sk)}
                            data-table-video={sk.id}
                            title={`${sk.videoTitle ?? ''} - The Organic Chemistry Tutor`}
                            aria-label={`${sk.videoTitle ?? sk.id} - The Organic Chemistry Tutor`}
                            className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-300"
                          >
                            <PlayCircle className="h-3.5 w-3.5" />
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => onOpenSkill(sk.id, undefined, 'priority')}
                          className="whitespace-nowrap rounded-lg bg-teal-800 px-2.5 py-1 text-[11px] font-bold text-white hover:bg-teal-900"
                        >
                          {t.plan.openSkill}
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
};
