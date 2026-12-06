import type { AutoPlan, AutoPlanDay, SkillData } from '../types';

export function todayIsoDate(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function addDaysIso(isoDate: string, offset: number): string {
  const [y, m, d] = isoDate.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  dt.setDate(dt.getDate() + offset);
  const yy = dt.getFullYear();
  const mm = String(dt.getMonth() + 1).padStart(2, '0');
  const dd = String(dt.getDate()).padStart(2, '0');
  return `${yy}-${mm}-${dd}`;
}

export function diffDaysInclusive(startIso: string, endIso: string): number {
  const [y1, m1, d1] = startIso.split('-').map(Number);
  const [y2, m2, d2] = endIso.split('-').map(Number);
  const t1 = new Date(y1, m1 - 1, d1).getTime();
  const t2 = new Date(y2, m2 - 1, d2).getTime();
  const diff = Math.round((t2 - t1) / 86400000) + 1;
  return Math.max(1, Math.min(90, diff));
}

export function generateAutoPlan(
  target: 'final' | 'mid1' | 'mid2',
  examDate: string,
  skills: SkillData[],
): AutoPlan {
  const startDate = todayIsoDate();
  const totalDays = diffDaysInclusive(startDate, examDate);

  let orderedSkills: SkillData[];
  if (target === 'mid1') {
    orderedSkills = skills.filter((s) => s.scope === 'mid1');
  } else if (target === 'mid2') {
    orderedSkills = skills.filter((s) => s.scope === 'mid2');
  } else {
    // Final Exam: strictly prioritize skills that actually repeat on Final Exams (rank 1..88),
    // then include remaining Midterm-only skills at the tail only if student wants full coverage
    const finalSkills = skills
      .filter((s) => s.finalCount > 0)
      .sort((a, b) => (a.finalRank ?? 999) - (b.finalRank ?? 999));
    orderedSkills = finalSkills;
  }

  // Reserve last 1 day (or 2 if totalDays >= 10) for dedicated Mock Exam & Hard Review
  const reserveReview = totalDays >= 10 ? 2 : totalDays >= 4 ? 1 : 0;
  const studyDays = Math.max(1, totalDays - reserveReview);

  const buckets: string[][] = Array.from({ length: studyDays }, () => []);
  // Distribute linearly by priority chunks (Tier 1 stays cleanly in earlier days)
  const n = orderedSkills.length;
  for (let i = 0; i < n; i++) {
    const dayIdx = Math.min(studyDays - 1, Math.floor((i * studyDays) / n));
    buckets[dayIdx].push(orderedSkills[i].id);
  }

  const days: AutoPlanDay[] = buckets.map((skillIds, idx) => ({
    dayIndex: idx + 1,
    date: addDaysIso(startDate, idx),
    isReviewDay: false,
    skillIds,
    completedSkillIds: [],
  }));

  for (let r = 0; r < reserveReview; r++) {
    const idx = studyDays + r;
    days.push({
      dayIndex: idx + 1,
      date: addDaysIso(startDate, idx),
      isReviewDay: true,
      skillIds: orderedSkills.slice(0, Math.min(6, orderedSkills.length)).map((s) => s.id),
      completedSkillIds: [],
    });
  }

  return {
    id: `plan_${Date.now()}`,
    target,
    startDate,
    examDate,
    days,
    createdAt: new Date().toISOString(),
  };
}
