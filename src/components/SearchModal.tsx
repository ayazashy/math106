import React, { useEffect, useMemo, useRef, useState } from 'react';
import { PlayCircle, Search, X } from 'lucide-react';
import type { MathDataset, SkillData } from '../types';
import { getText } from '../i18n';
import { useProgressStore } from '../store/useProgressStore';
import { MathText } from './MathText';

interface SearchModalProps {
  open: boolean;
  dataset: MathDataset;
  onClose: () => void;
  onJumpToSkill: (skillId: string, questionId?: string) => void;
  onPlayVideo?: (skill: SkillData) => void;
}

export const SearchModal: React.FC<SearchModalProps> = ({
  open,
  dataset,
  onClose,
  onJumpToSkill,
  onPlayVideo,
}) => {
  const { state } = useProgressStore();
  const t = getText(state.settings.lang);
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      setTimeout(() => inputRef.current?.focus(), 40);
    }
  }, [open]);

  const { matchedSkills, matchedQuestions } = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) {
      return {
        matchedSkills: dataset.skills.filter((s) => s.finalTier === 1).slice(0, 6),
        matchedQuestions: [],
      };
    }
    const skills = dataset.skills
      .filter(
        (s) =>
          s.id.toLowerCase().includes(q) ||
          s.section.toLowerCase().includes(q) ||
          s.title.toLowerCase().includes(q) ||
          s.trigger.toLowerCase().includes(q) ||
          s.bookletRef.toLowerCase().includes(q),
      )
      .slice(0, 8);

    const qs = dataset.questions
      .filter(
        (item) =>
          item.booklet.toLowerCase().includes(q) ||
          item.exam.toLowerCase().includes(q) ||
          item.skillId.toLowerCase().includes(q) ||
          item.problem.toLowerCase().includes(q),
      )
      .slice(0, 14);

    return { matchedSkills: skills, matchedQuestions: qs };
  }, [dataset, query]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center bg-slate-950/60 p-3 pt-12 sm:pt-20 backdrop-blur-sm">
      <div className="w-full max-w-2xl overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-700 dark:bg-slate-900">
        <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3 dark:border-slate-800">
          <h2 className="text-sm font-bold text-slate-800 dark:text-slate-100">{t.search.title}</h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="border-b border-slate-200 p-3 dark:border-slate-800">
          <div className="flex items-center gap-2 rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 focus-within:border-teal-600 dark:border-slate-700 dark:bg-slate-800">
            <Search className="h-4 w-4 text-teal-700 dark:text-teal-400" />
            <input
              ref={inputRef}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t.search.placeholder}
              className="w-full bg-transparent text-sm outline-none dark:text-white"
            />
          </div>
        </div>

        <div className="max-h-[62vh] overflow-y-auto p-3 space-y-4">
          {matchedSkills.length === 0 && matchedQuestions.length === 0 && (
            <div className="py-8 text-center text-sm text-slate-500">{t.search.noResults}</div>
          )}

          {matchedSkills.length > 0 && (
            <div>
              <div className="mb-2 text-xs font-bold text-slate-500 dark:text-slate-400">
                {t.search.skillsHeading}
              </div>
              <div className="space-y-1.5">
                {matchedSkills.map((sk) => (
                  <div
                    key={sk.id}
                    className="flex w-full items-center gap-1.5 rounded-xl border border-slate-200 p-2 transition hover:border-teal-600 hover:bg-teal-50/50 dark:border-slate-800 dark:hover:bg-slate-800"
                  >
                    <button
                      type="button"
                      onClick={() => {
                        onJumpToSkill(sk.id);
                        onClose();
                      }}
                      className="flex min-w-0 flex-1 items-center justify-between gap-2 text-start"
                    >
                      <div dir="ltr" className="math-ltr min-w-0 flex-1 text-sm font-medium text-slate-900 dark:text-white">
                        <span className="mr-2 rounded bg-teal-100 px-1.5 py-0.5 font-mono text-xs font-bold text-teal-900 dark:bg-teal-950 dark:text-teal-300">
                          {sk.id}
                        </span>
                        <MathText text={sk.title} />
                      </div>
                      <span className="shrink-0 rounded bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                        {sk.allCount} Qs
                      </span>
                    </button>
                    {sk.videoUrl && onPlayVideo && (
                      <button
                        type="button"
                        onClick={() => {
                          onClose();
                          onPlayVideo(sk);
                        }}
                        title={`${sk.videoTitle ?? ''} - The Organic Chemistry Tutor`}
                        aria-label={`${sk.videoTitle ?? sk.id} - The Organic Chemistry Tutor`}
                        className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-300"
                      >
                        <PlayCircle className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {matchedQuestions.length > 0 && (
            <div>
              <div className="mb-2 text-xs font-bold text-slate-500 dark:text-slate-400">
                {t.search.questionsHeading}
              </div>
              <div className="space-y-1.5">
                {matchedQuestions.map((q) => (
                  <button
                    key={q.id}
                    type="button"
                    onClick={() => {
                      onJumpToSkill(q.skillId, q.id);
                      onClose();
                    }}
                    className="block w-full rounded-xl border border-slate-200 p-2.5 text-start transition hover:border-teal-600 hover:bg-teal-50/50 dark:border-slate-800 dark:hover:bg-slate-800"
                  >
                    <div className="mb-1 flex flex-wrap items-center gap-1.5 text-xs">
                      <span dir="ltr" className="rounded bg-slate-100 px-1.5 py-0.5 font-mono font-bold text-teal-800 dark:bg-slate-800 dark:text-teal-300">
                        {q.booklet}
                      </span>
                      <span dir="ltr" className="rounded bg-rose-50 px-1.5 py-0.5 font-mono font-semibold text-rose-800 dark:bg-rose-950/60 dark:text-rose-300">
                        {q.exam}
                      </span>
                      <span dir="ltr" className="font-mono text-slate-500">
                        Skill {q.skillId}
                      </span>
                    </div>
                    <MathText text={q.problem} block className="text-sm text-slate-800 dark:text-slate-200 line-clamp-2" />
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
