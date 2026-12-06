import React, { useMemo, useState } from 'react';
import { Edit3, ExternalLink, Search, StickyNote, Trash2 } from 'lucide-react';
import type { MathDataset } from '../types';
import { getText } from '../i18n';
import { useProgressStore } from '../store/useProgressStore';
import { MathText } from './MathText';

interface CombinedNotesCardProps {
  dataset: MathDataset;
  onOpenSkill: (skillId: string, questionId?: string, modeOverride?: 'priority' | 'syllabus') => void;
}

type CombinedNoteItem =
  | {
      key: string;
      kind: 'skill';
      skillId: string;
      title: string;
      note: string;
      updatedAt: string;
    }
  | {
      key: string;
      kind: 'question';
      questionId: string;
      skillId: string;
      booklet: string;
      exam: string;
      problem: string;
      note: string;
      updatedAt: string;
    };

export const CombinedNotesCard: React.FC<CombinedNotesCardProps> = ({
  dataset,
  onOpenSkill,
}) => {
  const { state, setSkillNote, setQuestionNote } = useProgressStore();
  const t = getText(state.settings.lang);

  const [filterKind, setFilterKind] = useState<'all' | 'skill' | 'question'>('all');
  const [query, setQuery] = useState('');
  const [editingKey, setEditingKey] = useState<string | null>(null);
  const [draftText, setDraftText] = useState('');

  const skillById = useMemo(
    () => new Map(dataset.skills.map((s) => [s.id, s])),
    [dataset.skills],
  );
  const questionById = useMemo(
    () => new Map(dataset.questions.map((q) => [q.id, q])),
    [dataset.questions],
  );

  const allNotes = useMemo<CombinedNoteItem[]>(() => {
    const out: CombinedNoteItem[] = [];

    for (const [sid, rawNote] of Object.entries(state.skillNotes)) {
      const text = rawNote?.trim();
      if (!text) continue;
      const sk = skillById.get(sid);
      out.push({
        key: `skill:${sid}`,
        kind: 'skill',
        skillId: sid,
        title: sk?.title ?? sid,
        note: text,
        updatedAt: '',
      });
    }

    for (const [qid, prog] of Object.entries(state.questionProgress)) {
      const text = prog?.note?.trim();
      if (!text) continue;
      const q = questionById.get(qid);
      if (!q) continue;
      out.push({
        key: `question:${qid}`,
        kind: 'question',
        questionId: qid,
        skillId: q.skillId,
        booklet: q.booklet,
        exam: q.exam,
        problem: q.problem,
        note: text,
        updatedAt: prog.updatedAt ?? '',
      });
    }

    return out.sort((a, b) => {
      if (a.updatedAt && b.updatedAt) return b.updatedAt.localeCompare(a.updatedAt);
      if (a.updatedAt) return -1;
      if (b.updatedAt) return 1;
      return a.skillId.localeCompare(b.skillId);
    });
  }, [state.skillNotes, state.questionProgress, skillById, questionById]);

  const visibleNotes = useMemo(() => {
    const q = query.trim().toLowerCase();
    return allNotes.filter((item) => {
      if (filterKind !== 'all' && item.kind !== filterKind) return false;
      if (!q) return true;
      if (item.note.toLowerCase().includes(q)) return true;
      if (item.skillId.toLowerCase().includes(q)) return true;
      if (item.kind === 'skill') return item.title.toLowerCase().includes(q);
      return (
        item.booklet.toLowerCase().includes(q) ||
        item.exam.toLowerCase().includes(q) ||
        item.problem.toLowerCase().includes(q)
      );
    });
  }, [allNotes, filterKind, query]);

  const skillNotesCount = allNotes.filter((n) => n.kind === 'skill').length;
  const questionNotesCount = allNotes.filter((n) => n.kind === 'question').length;

  const startEdit = (item: CombinedNoteItem) => {
    setEditingKey(item.key);
    setDraftText(item.note);
  };

  const saveEdit = (item: CombinedNoteItem) => {
    if (item.kind === 'skill') {
      setSkillNote(item.skillId, draftText);
    } else {
      setQuestionNote(item.questionId, draftText);
    }
    setEditingKey(null);
  };

  const deleteItem = (item: CombinedNoteItem) => {
    if (item.kind === 'skill') {
      setSkillNote(item.skillId, '');
    } else {
      setQuestionNote(item.questionId, '');
    }
    if (editingKey === item.key) setEditingKey(null);
  };

  return (
    <section
      id="dashboard-notes"
      className="rounded-2xl border border-amber-200 bg-white p-4 shadow-sm dark:border-amber-900/60 dark:bg-slate-900 sm:p-5 space-y-3"
    >
      <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
        <h2 className="flex items-center gap-2 text-base font-bold text-slate-900 dark:text-white">
          <StickyNote className="h-5 w-5 shrink-0 text-amber-600 dark:text-amber-400" />
          <span>{t.dashboard.notesTitle}</span>
          <span className="rounded-full bg-amber-100 px-2 py-0.5 font-mono text-xs font-bold text-amber-900 dark:bg-amber-950/60 dark:text-amber-300">
            {allNotes.length}
          </span>
        </h2>

        {allNotes.length > 0 && (
          <div className="flex items-center gap-2 rounded-xl border border-slate-300 bg-slate-50 px-3 py-1.5 dark:border-slate-700 dark:bg-slate-800 sm:w-64">
            <Search className="h-3.5 w-3.5 text-slate-500" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t.dashboard.notesSearchPlaceholder}
              className="w-full bg-transparent text-xs outline-none dark:text-white"
            />
          </div>
        )}
      </div>

      {allNotes.length === 0 ? (
        <div className="rounded-xl border border-dashed border-amber-300/80 bg-amber-50/50 px-4 py-5 text-center text-xs leading-relaxed text-amber-950 dark:border-amber-800/60 dark:bg-amber-950/20 dark:text-amber-200">
          {t.dashboard.notesEmpty}
        </div>
      ) : (
        <>
          <div className="flex flex-wrap gap-1.5 text-xs">
            {(
              [
                ['all', `${t.dashboard.notesFilterAll} (${allNotes.length})`],
                ['skill', `${t.dashboard.notesFilterSkill} (${skillNotesCount})`],
                ['question', `${t.dashboard.notesFilterQuestion} (${questionNotesCount})`],
              ] as const
            ).map(([k, lbl]) => (
              <button
                key={k}
                type="button"
                onClick={() => setFilterKind(k)}
                className={`rounded-lg px-2.5 py-1 font-bold transition ${
                  filterKind === k
                    ? 'bg-amber-600 text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300'
                }`}
              >
                {lbl}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {visibleNotes.map((item) => {
              const isEditing = editingKey === item.key;
              return (
                <div
                  key={item.key}
                  className="flex flex-col justify-between rounded-xl border border-amber-200 bg-amber-50/40 p-3.5 dark:border-amber-900/50 dark:bg-amber-950/15"
                >
                  <div>
                    {/* Card Header */}
                    <div className="mb-2 flex flex-wrap items-center justify-between gap-2 text-xs">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span
                          className={`rounded px-1.5 py-0.5 text-[11px] font-bold ${
                            item.kind === 'skill'
                              ? 'bg-teal-100 text-teal-900 dark:bg-teal-950/70 dark:text-teal-300'
                              : 'bg-rose-100 text-rose-900 dark:bg-rose-950/70 dark:text-rose-300'
                          }`}
                        >
                          {item.kind === 'skill'
                            ? t.dashboard.noteBadgeSkill
                            : t.dashboard.noteBadgeQuestion}
                        </span>
                        <span dir="ltr" className="font-mono font-bold text-slate-800 dark:text-slate-200">
                          {item.kind === 'skill'
                            ? `Skill ${item.skillId}`
                            : `${item.booklet} · ${item.exam}`}
                        </span>
                      </div>

                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() =>
                            isEditing ? saveEdit(item) : startEdit(item)
                          }
                          className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                        >
                          <Edit3 className="h-3 w-3" />
                          <span>{isEditing ? t.dashboard.noteSave : t.dashboard.noteEdit}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteItem(item)}
                          title={t.dashboard.noteDelete}
                          aria-label={t.dashboard.noteDelete}
                          className="rounded-md border border-slate-200 bg-white p-1 text-rose-600 hover:bg-rose-50 dark:border-slate-700 dark:bg-slate-800 dark:text-rose-400"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            onOpenSkill(
                              item.skillId,
                              item.kind === 'question' ? item.questionId : undefined,
                            )
                          }
                          className="inline-flex items-center gap-1 rounded-md bg-teal-800 px-2 py-1 text-[11px] font-bold text-white hover:bg-teal-900"
                        >
                          <span>{t.dashboard.noteOpen}</span>
                          <ExternalLink className="h-3 w-3" />
                        </button>
                      </div>
                    </div>

                    {/* Context Title or Question Snippet */}
                    <MathText
                      text={item.kind === 'skill' ? item.title : item.problem}
                      block
                      className="mb-2 text-xs text-slate-600 dark:text-slate-400 line-clamp-2"
                    />
                  </div>

                  {/* Note Body or Editor */}
                  {isEditing ? (
                    <textarea
                      dir="auto"
                      value={draftText}
                      onChange={(e) => setDraftText(e.target.value)}
                      rows={3}
                      className="w-full rounded-lg border border-amber-400 bg-white p-2 text-xs outline-none focus:border-teal-600 dark:border-amber-700 dark:bg-slate-900 dark:text-white"
                    />
                  ) : (
                    <div
                      dir="auto"
                      className="whitespace-pre-wrap rounded-lg border border-amber-200/80 bg-white px-3 py-2 text-sm text-slate-900 dark:border-amber-900/40 dark:bg-slate-900 dark:text-slate-100"
                    >
                      {item.note}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </>
      )}
    </section>
  );
};
