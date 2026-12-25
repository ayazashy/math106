export type Scope = 'mid1' | 'mid2' | 'apps';
export type Lang = 'ar' | 'en';
export type ThemeMode = 'light' | 'dark';
export type FontScale = 'normal' | 'large' | 'xl';
export type QuestionStatus = 'unseen' | 'mastered' | 'review' | 'hard';
export type SkillStatus = 'not_started' | 'in_progress' | 'mastered';
export type StudyMode = 'priority' | 'syllabus';
export type ActiveTab = 'dashboard' | 'study' | 'tree' | 'plan' | 'exams';
export type DashboardTargetMode = 'all' | 'finals' | 'last_x_finals';

export interface McqOption {
  key: 'a' | 'b' | 'c' | 'd';
  text: string;
}

export interface McqData {
  stem: string;
  options: McqOption[];
  correct: 'a' | 'b' | 'c' | 'd';
}

export interface SectionData {
  id: string;
  part: string;
  scope: Scope;
  title: string;
  booklet: string;
  totalQs: number;
  priority: string;
  exam: string;
  skillIds: string[];
}

export interface SkillData {
  id: string;
  section: string;
  scope: Scope;
  title: string;
  bookletRef: string;
  trigger: string;
  strategy: string;
  formulas: string[];
  tariqRef: string;
  beginnerIntro: string;
  fullMarkChecklist: string[];
  commonPitfalls: string;
  svgFile: string | null;
  allCount: number;
  finalCount: number;
  distinctFinals: number;
  recentCount: number;
  distinctRecent: number;
  finalTier: 0 | 1 | 2 | 3 | 4;
  finalRank: number | null;
  videoUrl?: string;
  videoTitle?: string;
  videoMatchType?: 'exact' | 'topic';
}

export interface QuestionData {
  id: string;
  skillId: string;
  section: string;
  scope: Scope;
  booklet: string;
  exam: string;
  isFinal: boolean;
  isRecentFinal: boolean;
  problem: string;
  mcq: McqData | null;
  steps: string[][];
  answer: string;
  figure: string | null;
}

export interface PastFinalData {
  exam: string;
  isRecent: boolean;
  questionIds: string[];
}

export interface DownloadMeta {
  srcName: string;
  fileName: string;
  sizeMb: number;
  pages: number;
}

export interface MathDataset {
  meta: {
    totalQuestions: number;
    totalSkills: number;
    totalSections: number;
    totalFinalQuestions: number;
    totalPastFinals: number;
    mcqQuestions: number;
    recentFinals: string[];
    downloads: DownloadMeta[];
  };
  sections: SectionData[];
  skills: SkillData[];
  questions: QuestionData[];
  pastFinals: PastFinalData[];
}

export interface QuestionProgressEntry {
  status: QuestionStatus;
  bookmarked?: boolean;
  note?: string;
  updatedAt: string;
}

export interface AutoPlanDay {
  dayIndex: number;
  date: string;
  isReviewDay?: boolean;
  skillIds: string[];
  completedSkillIds: string[];
}

export interface AutoPlan {
  id: string;
  target: 'final' | 'mid1' | 'mid2';
  startDate: string;
  examDate: string;
  days: AutoPlanDay[];
  createdAt: string;
}

export interface CustomStudyList {
  id: string;
  name: string;
  skillIds: string[];
  completedSkillIds: string[];
  createdAt: string;
}

export interface ExamAttempt {
  id: string;
  kind: 'blind' | 'past_final';
  title: string;
  questionIds: string[];
  correctCount: number;
  totalCount: number;
  durationSec: number;
  completedAt: string;
}

export interface ProgressState {
  version: 1;
  settings: {
    lang: Lang;
    theme: ThemeMode;
    fontSize: FontScale;
    studyMode: StudyMode;
    dashboardTargetMode: DashboardTargetMode;
    dashboardLastFinalsCount: number;
  };
  lastVisited: {
    skillId: string | null;
    questionId: string | null;
  };
  streak: {
    days: number;
    lastActiveDate: string | null;
    dailyCount: number;
  };
  questionProgress: Record<string, QuestionProgressEntry>;
  skillStatus: Record<string, SkillStatus>;
  skillChecklist: Record<string, number[]>;
  skillNotes: Record<string, string>;
  studyPlan: {
    autoPlan: AutoPlan | null;
    customLists: CustomStudyList[];
  };
  examHistory: ExamAttempt[];
}
