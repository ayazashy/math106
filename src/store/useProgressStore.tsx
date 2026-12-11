import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import type {
  AutoPlan,
  CustomStudyList,
  DashboardTargetMode,
  ExamAttempt,
  FontScale,
  Lang,
  ProgressState,
  QuestionStatus,
  SkillStatus,
  StudyMode,
  ThemeMode,
} from '../types';
import { addDaysIso, todayIsoDate } from '../utils/planGenerator';

const STORAGE_KEY = 'math106_study_state_v1';

export function createInitialProgressState(): ProgressState {
  return {
    version: 1,
    settings: {
      lang: 'ar',
      theme: 'light',
      fontSize: 'normal',
      studyMode: 'priority',
      dashboardTargetMode: 'all',
      dashboardLastFinalsCount: 8,
    },
    lastVisited: {
      skillId: null,
      questionId: null,
    },
    streak: {
      days: 0,
      lastActiveDate: null,
      dailyCount: 0,
    },
    questionProgress: {},
    skillStatus: {},
    skillChecklist: {},
    skillNotes: {},
    studyPlan: {
      autoPlan: null,
      customLists: [],
    },
    examHistory: [],
  };
}

function loadState(): ProgressState {
  const base = createInitialProgressState();
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return base;
    const parsed = JSON.parse(raw) as Partial<ProgressState>;
    if (!parsed || parsed.version !== 1) return base;
    return {
      ...base,
      ...parsed,
      settings: { ...base.settings, ...(parsed.settings ?? {}) },
      lastVisited: { ...base.lastVisited, ...(parsed.lastVisited ?? {}) },
      streak: { ...base.streak, ...(parsed.streak ?? {}) },
      questionProgress: parsed.questionProgress ?? {},
      skillStatus: parsed.skillStatus ?? {},
      skillChecklist: parsed.skillChecklist ?? {},
      skillNotes: parsed.skillNotes ?? {},
      studyPlan: {
        autoPlan: parsed.studyPlan?.autoPlan ?? null,
        customLists: Array.isArray(parsed.studyPlan?.customLists) ? parsed.studyPlan.customLists : [],
      },
      examHistory: Array.isArray(parsed.examHistory) ? parsed.examHistory : [],
    };
  } catch {
    return base;
  }
}

const STATUS_RANK: Record<QuestionStatus, number> = {
  unseen: 0,
  hard: 1,
  review: 2,
  mastered: 3,
};

function mergeStates(curr: ProgressState, inc: ProgressState): ProgressState {
  const qp = { ...curr.questionProgress };
  for (const [qid, entry] of Object.entries(inc.questionProgress ?? {})) {
    const prev = qp[qid];
    if (!prev) {
      qp[qid] = entry;
    } else {
      const winnerStatus =
        STATUS_RANK[entry.status] >= STATUS_RANK[prev.status] ? entry.status : prev.status;
      qp[qid] = {
        status: winnerStatus,
        bookmarked: Boolean(prev.bookmarked || entry.bookmarked),
        note: entry.note?.trim() ? entry.note : prev.note,
        updatedAt: entry.updatedAt > prev.updatedAt ? entry.updatedAt : prev.updatedAt,
      };
    }
  }

  const ss = { ...curr.skillStatus };
  const ssRank: Record<SkillStatus, number> = { not_started: 0, in_progress: 1, mastered: 2 };
  for (const [sid, st] of Object.entries(inc.skillStatus ?? {})) {
    if (!ss[sid] || ssRank[st] >= ssRank[ss[sid]]) {
      ss[sid] = st;
    }
  }

  const sc: Record<string, number[]> = { ...curr.skillChecklist };
  for (const [sid, arr] of Object.entries(inc.skillChecklist ?? {})) {
    sc[sid] = Array.from(new Set([...(sc[sid] ?? []), ...arr])).sort((a, b) => a - b);
  }

  const sn = { ...curr.skillNotes };
  for (const [sid, txt] of Object.entries(inc.skillNotes ?? {})) {
    if (txt && txt.trim()) {
      sn[sid] = sn[sid] && sn[sid] !== txt ? `${sn[sid]}\n${txt}` : txt;
    }
  }

  const listMap = new Map<string, CustomStudyList>();
  for (const l of curr.studyPlan.customLists) listMap.set(l.id, l);
  for (const l of inc.studyPlan?.customLists ?? []) {
    if (!listMap.has(l.id)) listMap.set(l.id, l);
  }

  const histMap = new Map<string, ExamAttempt>();
  for (const h of curr.examHistory) histMap.set(h.id, h);
  for (const h of inc.examHistory ?? []) {
    if (!histMap.has(h.id)) histMap.set(h.id, h);
  }

  return {
    version: 1,
    settings: curr.settings,
    lastVisited: curr.lastVisited.skillId ? curr.lastVisited : inc.lastVisited,
    streak: {
      days: Math.max(curr.streak.days, inc.streak?.days ?? 0),
      lastActiveDate: curr.streak.lastActiveDate ?? inc.streak?.lastActiveDate ?? null,
      dailyCount: Math.max(curr.streak.dailyCount, inc.streak?.dailyCount ?? 0),
    },
    questionProgress: qp,
    skillStatus: ss,
    skillChecklist: sc,
    skillNotes: sn,
    studyPlan: {
      autoPlan: curr.studyPlan.autoPlan ?? inc.studyPlan?.autoPlan ?? null,
      customLists: Array.from(listMap.values()),
    },
    examHistory: Array.from(histMap.values()).sort((a, b) =>
      b.completedAt.localeCompare(a.completedAt),
    ),
  };
}

interface ProgressContextValue {
  state: ProgressState;
  setLang: (lang: Lang) => void;
  setTheme: (theme: ThemeMode) => void;
  setFontSize: (fontSize: FontScale) => void;
  setStudyMode: (mode: StudyMode) => void;
  setDashboardTarget: (mode: DashboardTargetMode, lastFinalsCount?: number) => void;
  setLastVisited: (skillId: string | null, questionId?: string | null) => void;
  setQuestionStatus: (questionId: string, status: QuestionStatus) => void;
  toggleBookmark: (questionId: string) => void;
  setQuestionNote: (questionId: string, note: string) => void;
  setSkillStatus: (skillId: string, status: SkillStatus) => void;
  toggleChecklistItem: (skillId: string, idx: number) => void;
  setSkillNote: (skillId: string, note: string) => void;
  setAutoPlan: (plan: AutoPlan | null) => void;
  togglePlanDaySkill: (dayIndex: number, skillId: string) => void;
  shiftUnfinishedPlanDays: () => void;
  createCustomList: (name: string, skillIds: string[]) => void;
  toggleCustomListSkill: (listId: string, skillId: string) => void;
  deleteCustomList: (listId: string) => void;
  addExamAttempt: (attempt: ExamAttempt) => void;
  exportJson: () => string;
  exportSyncCode: () => string;
  importJson: (raw: string, mode: 'replace' | 'merge') => boolean;
  importSyncCode: (code: string, mode: 'replace' | 'merge') => boolean;
  resetAll: () => void;
}

const ProgressContext = createContext<ProgressContextValue | null>(null);

export const ProgressProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<ProgressState>(loadState);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors gracefully
    }
  }, [state]);

  useEffect(() => {
    const html = document.documentElement;
    html.lang = state.settings.lang;
    html.dir = state.settings.lang === 'ar' ? 'rtl' : 'ltr';
    html.classList.toggle('dark', state.settings.theme === 'dark');
    html.classList.remove('font-large', 'font-xl');
    if (state.settings.fontSize === 'large') html.classList.add('font-large');
    if (state.settings.fontSize === 'xl') html.classList.add('font-xl');
  }, [state.settings.lang, state.settings.theme, state.settings.fontSize]);

  const setLang = useCallback((lang: Lang) => {
    setState((s) => ({ ...s, settings: { ...s.settings, lang } }));
  }, []);

  const setTheme = useCallback((theme: ThemeMode) => {
    setState((s) => ({ ...s, settings: { ...s.settings, theme } }));
  }, []);

  const setFontSize = useCallback((fontSize: FontScale) => {
    setState((s) => ({ ...s, settings: { ...s.settings, fontSize } }));
  }, []);

  const setStudyMode = useCallback((studyMode: StudyMode) => {
    setState((s) => ({ ...s, settings: { ...s.settings, studyMode } }));
  }, []);

  const setDashboardTarget = useCallback(
    (dashboardTargetMode: DashboardTargetMode, lastFinalsCount?: number) => {
      setState((s) => ({
        ...s,
        settings: {
          ...s.settings,
          dashboardTargetMode,
          dashboardLastFinalsCount:
            typeof lastFinalsCount === 'number' && !Number.isNaN(lastFinalsCount)
              ? Math.max(1, Math.min(21, Math.round(lastFinalsCount)))
              : s.settings.dashboardLastFinalsCount,
        },
      }));
    },
    [],
  );

  const setLastVisited = useCallback((skillId: string | null, questionId: string | null = null) => {
    setState((s) => {
      if (s.lastVisited.skillId === skillId && s.lastVisited.questionId === questionId) return s;
      return { ...s, lastVisited: { skillId, questionId } };
    });
  }, []);

  const bumpStreak = (prev: ProgressState['streak']): ProgressState['streak'] => {
    const today = todayIsoDate();
    if (prev.lastActiveDate === today) {
      return { ...prev, dailyCount: prev.dailyCount + 1 };
    }
    const yesterday = addDaysIso(today, -1);
    const nextDays = prev.lastActiveDate === yesterday ? prev.days + 1 : 1;
    return {
      days: nextDays,
      lastActiveDate: today,
      dailyCount: 1,
    };
  };

  const setQuestionStatus = useCallback((questionId: string, status: QuestionStatus) => {
    setState((s) => {
      const prev = s.questionProgress[questionId];
      const nextEntry = {
        status,
        bookmarked: prev?.bookmarked ?? false,
        note: prev?.note ?? '',
        updatedAt: new Date().toISOString(),
      };
      const streak = status !== 'unseen' ? bumpStreak(s.streak) : s.streak;
      return {
        ...s,
        streak,
        questionProgress: { ...s.questionProgress, [questionId]: nextEntry },
      };
    });
  }, []);

  const toggleBookmark = useCallback((questionId: string) => {
    setState((s) => {
      const prev = s.questionProgress[questionId];
      return {
        ...s,
        questionProgress: {
          ...s.questionProgress,
          [questionId]: {
            status: prev?.status ?? 'unseen',
            bookmarked: !(prev?.bookmarked ?? false),
            note: prev?.note ?? '',
            updatedAt: new Date().toISOString(),
          },
        },
      };
    });
  }, []);

  const setQuestionNote = useCallback((questionId: string, note: string) => {
    setState((s) => {
      const prev = s.questionProgress[questionId];
      return {
        ...s,
        questionProgress: {
          ...s.questionProgress,
          [questionId]: {
            status: prev?.status ?? 'unseen',
            bookmarked: prev?.bookmarked ?? false,
            note,
            updatedAt: new Date().toISOString(),
          },
        },
      };
    });
  }, []);

  const setSkillStatus = useCallback((skillId: string, status: SkillStatus) => {
    setState((s) => ({
      ...s,
      skillStatus: { ...s.skillStatus, [skillId]: status },
    }));
  }, []);

  const toggleChecklistItem = useCallback((skillId: string, idx: number) => {
    setState((s) => {
      const cur = s.skillChecklist[skillId] ?? [];
      const next = cur.includes(idx) ? cur.filter((x) => x !== idx) : [...cur, idx].sort((a, b) => a - b);
      return {
        ...s,
        skillChecklist: { ...s.skillChecklist, [skillId]: next },
      };
    });
  }, []);

  const setSkillNote = useCallback((skillId: string, note: string) => {
    setState((s) => ({
      ...s,
      skillNotes: { ...s.skillNotes, [skillId]: note },
    }));
  }, []);

  const setAutoPlan = useCallback((autoPlan: AutoPlan | null) => {
    setState((s) => ({ ...s, studyPlan: { ...s.studyPlan, autoPlan } }));
  }, []);

  const togglePlanDaySkill = useCallback((dayIndex: number, skillId: string) => {
    setState((s) => {
      const plan = s.studyPlan.autoPlan;
      if (!plan) return s;
      const days = plan.days.map((d) => {
        if (d.dayIndex !== dayIndex) return d;
        const has = d.completedSkillIds.includes(skillId);
        return {
          ...d,
          completedSkillIds: has
            ? d.completedSkillIds.filter((id) => id !== skillId)
            : [...d.completedSkillIds, skillId],
        };
      });
      return { ...s, studyPlan: { ...s.studyPlan, autoPlan: { ...plan, days } } };
    });
  }, []);

  const shiftUnfinishedPlanDays = useCallback(() => {
    setState((s) => {
      const plan = s.studyPlan.autoPlan;
      if (!plan || plan.days.length < 2) return s;
      const days = plan.days.map((d) => ({
        ...d,
        skillIds: [...d.skillIds],
        completedSkillIds: [...d.completedSkillIds],
      }));
      for (let i = 0; i < days.length - 1; i++) {
        const incomplete = days[i].skillIds.filter(
          (id) => !days[i].completedSkillIds.includes(id),
        );
        if (incomplete.length > 0 && !days[i].isReviewDay) {
          days[i].skillIds = days[i].skillIds.filter((id) =>
            days[i].completedSkillIds.includes(id),
          );
          const mergedNext = new Set([...incomplete, ...days[i + 1].skillIds]);
          days[i + 1].skillIds = Array.from(mergedNext);
        }
      }
      return { ...s, studyPlan: { ...s.studyPlan, autoPlan: { ...plan, days } } };
    });
  }, []);

  const createCustomList = useCallback((name: string, skillIds: string[]) => {
    const cleanName = name.trim();
    if (!cleanName || skillIds.length === 0) return;
    const item: CustomStudyList = {
      id: `list_${Date.now()}`,
      name: cleanName,
      skillIds,
      completedSkillIds: [],
      createdAt: new Date().toISOString(),
    };
    setState((s) => ({
      ...s,
      studyPlan: { ...s.studyPlan, customLists: [item, ...s.studyPlan.customLists] },
    }));
  }, []);

  const toggleCustomListSkill = useCallback((listId: string, skillId: string) => {
    setState((s) => ({
      ...s,
      studyPlan: {
        ...s.studyPlan,
        customLists: s.studyPlan.customLists.map((l) => {
          if (l.id !== listId) return l;
          const has = l.completedSkillIds.includes(skillId);
          return {
            ...l,
            completedSkillIds: has
              ? l.completedSkillIds.filter((id) => id !== skillId)
              : [...l.completedSkillIds, skillId],
          };
        }),
      },
    }));
  }, []);

  const deleteCustomList = useCallback((listId: string) => {
    setState((s) => ({
      ...s,
      studyPlan: {
        ...s.studyPlan,
        customLists: s.studyPlan.customLists.filter((l) => l.id !== listId),
      },
    }));
  }, []);

  const addExamAttempt = useCallback((attempt: ExamAttempt) => {
    setState((s) => ({
      ...s,
      examHistory: [attempt, ...s.examHistory].slice(0, 50),
    }));
  }, []);

  const exportJson = useCallback(() => JSON.stringify(state, null, 2), [state]);

  const exportSyncCode = useCallback(() => {
    const json = JSON.stringify(state);
    const bytes = new TextEncoder().encode(json);
    let bin = '';
    bytes.forEach((b) => {
      bin += String.fromCharCode(b);
    });
    return btoa(bin);
  }, [state]);

  const importJson = useCallback((raw: string, mode: 'replace' | 'merge'): boolean => {
    try {
      const parsed = JSON.parse(raw) as ProgressState;
      if (!parsed || parsed.version !== 1 || typeof parsed.questionProgress !== 'object') {
        return false;
      }
      const base = createInitialProgressState();
      const sanitized: ProgressState = {
        ...base,
        ...parsed,
        settings: { ...base.settings, ...(parsed.settings ?? {}) },
        lastVisited: { ...base.lastVisited, ...(parsed.lastVisited ?? {}) },
        streak: { ...base.streak, ...(parsed.streak ?? {}) },
        questionProgress: parsed.questionProgress ?? {},
        skillStatus: parsed.skillStatus ?? {},
        skillChecklist: parsed.skillChecklist ?? {},
        skillNotes: parsed.skillNotes ?? {},
        studyPlan: {
          autoPlan: parsed.studyPlan?.autoPlan ?? null,
          customLists: Array.isArray(parsed.studyPlan?.customLists)
            ? parsed.studyPlan.customLists
            : [],
        },
        examHistory: Array.isArray(parsed.examHistory) ? parsed.examHistory : [],
      };
      setState((curr) => (mode === 'replace' ? sanitized : mergeStates(curr, sanitized)));
      return true;
    } catch {
      return false;
    }
  }, []);

  const importSyncCode = useCallback(
    (code: string, mode: 'replace' | 'merge'): boolean => {
      try {
        const clean = code.trim();
        const bin = atob(clean);
        const bytes = new Uint8Array(bin.length);
        for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
        const json = new TextDecoder().decode(bytes);
        return importJson(json, mode);
      } catch {
        return false;
      }
    },
    [importJson],
  );

  const resetAll = useCallback(() => {
    setState((s) => ({
      ...createInitialProgressState(),
      settings: s.settings,
    }));
  }, []);

  return (
    <ProgressContext.Provider
      value={{
        state,
        setLang,
        setTheme,
        setFontSize,
        setStudyMode,
        setDashboardTarget,
        setLastVisited,
        setQuestionStatus,
        toggleBookmark,
        setQuestionNote,
        setSkillStatus,
        toggleChecklistItem,
        setSkillNote,
        setAutoPlan,
        togglePlanDaySkill,
        shiftUnfinishedPlanDays,
        createCustomList,
        toggleCustomListSkill,
        deleteCustomList,
        addExamAttempt,
        exportJson,
        exportSyncCode,
        importJson,
        importSyncCode,
        resetAll,
      }}
    >
      {children}
    </ProgressContext.Provider>
  );
};

export function useProgressStore() {
  const ctx = useContext(ProgressContext);
  if (!ctx) throw new Error('useProgressStore must be used inside ProgressProvider');
  return ctx;
}
