import React, { useEffect, useState } from 'react';
import type { ActiveTab, MathDataset, SkillData } from './types';
import { trackEvent } from './utils/analytics';
import { ProgressProvider, useProgressStore } from './store/useProgressStore';
import { TopBar } from './components/TopBar';
import { NavShell } from './components/NavShell';
import { SearchModal } from './components/SearchModal';
import { BackupModal } from './components/BackupModal';
import { SkillVideoModal } from './components/BuiltInVideoPlayer';
import { Footer } from './components/Footer';
import { DashboardPage } from './pages/DashboardPage';
import { StudyPage } from './pages/StudyPage';
import { IntegrationTreePage } from './pages/IntegrationTreePage';
import { PlanPage } from './pages/PlanPage';
import { ExamsPage } from './pages/ExamsPage';

const AppInner: React.FC<{ dataset: MathDataset }> = ({ dataset }) => {
  const { state, setStudyMode } = useProgressStore();
  const [activeTab, setActiveTab] = useState<ActiveTab>('dashboard');
  const [selectedSkillId, setSelectedSkillId] = useState<string>(
    state.lastVisited.skillId ?? dataset.skills[0].id,
  );
  const [focusQuestionId, setFocusQuestionId] = useState<string | null>(null);
  const [globalQueueMode, setGlobalQueueMode] = useState<'bookmarked' | 'hardOrReview' | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [backupOpen, setBackupOpen] = useState(false);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [activeVideoSkill, setActiveVideoSkill] = useState<SkillData | null>(null);

  useEffect(() => {
    trackEvent('page_view', { tab: activeTab, course: 'math106' });
  }, [activeTab]);

  // Global Ctrl+K shortcut for search
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((v) => !v);
      } else if (e.key === 'Escape') {
        setSearchOpen(false);
        setBackupOpen(false);
        setMobileSidebarOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const handleOpenSkill = (
    skillId: string,
    questionId?: string,
    modeOverride?: 'priority' | 'syllabus',
  ) => {
    if (modeOverride) setStudyMode(modeOverride);
    setGlobalQueueMode(null);
    setSelectedSkillId(skillId);
    setFocusQuestionId(questionId ?? null);
    setActiveTab('study');
  };

  const handleOpenQueue = (queue: 'bookmarked' | 'hardOrReview') => {
    setGlobalQueueMode(queue);
    setFocusQuestionId(null);
    setActiveTab('study');
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <TopBar
        downloads={dataset.meta.downloads}
        onOpenSidebar={() => setMobileSidebarOpen(true)}
        onOpenSearch={() => setSearchOpen(true)}
        onOpenBackup={() => setBackupOpen(true)}
        onGoDashboard={() => setActiveTab('dashboard')}
      />

      <NavShell
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        mobileSidebarOpen={mobileSidebarOpen}
        onCloseMobileSidebar={() => setMobileSidebarOpen(false)}
      >
        {activeTab === 'dashboard' && (
          <DashboardPage
            dataset={dataset}
            onOpenSkill={handleOpenSkill}
            onOpenGlobalQueue={handleOpenQueue}
            onOpenTree={() => setActiveTab('tree')}
            onPlayVideo={(sk) => setActiveVideoSkill(sk)}
          />
        )}
        {activeTab === 'study' && (
          <StudyPage
            dataset={dataset}
            selectedSkillId={selectedSkillId}
            onSelectSkill={(sid) => {
              setSelectedSkillId(sid);
              setFocusQuestionId(null);
            }}
            globalQueueMode={globalQueueMode}
            onClearGlobalQueue={() => setGlobalQueueMode(null)}
            focusQuestionId={focusQuestionId}
            onPlayVideo={(sk) => setActiveVideoSkill(sk)}
          />
        )}
        {activeTab === 'tree' && (
          <IntegrationTreePage
            dataset={dataset}
            onOpenSkill={(sid) => handleOpenSkill(sid)}
            onPlayVideo={(sk) => setActiveVideoSkill(sk)}
          />
        )}
        {activeTab === 'plan' && (
          <PlanPage
            dataset={dataset}
            onOpenSkill={(sid) => handleOpenSkill(sid)}
            onPlayVideo={(sk) => setActiveVideoSkill(sk)}
          />
        )}
        {activeTab === 'exams' && (
          <ExamsPage
            dataset={dataset}
            onOpenSkill={(sid) => handleOpenSkill(sid)}
            onPlayVideo={(sk) => setActiveVideoSkill(sk)}
          />
        )}
      </NavShell>

      <Footer onStartPractice={() => setActiveTab('study')} />

      <SearchModal
        open={searchOpen}
        dataset={dataset}
        onClose={() => setSearchOpen(false)}
        onJumpToSkill={(sid, qid) => handleOpenSkill(sid, qid)}
        onPlayVideo={(sk) => setActiveVideoSkill(sk)}
      />

      <BackupModal open={backupOpen} onClose={() => setBackupOpen(false)} />

      <SkillVideoModal
        skill={activeVideoSkill}
        lang={state.settings.lang}
        onClose={() => setActiveVideoSkill(null)}
        onOpenSkill={(sid) => handleOpenSkill(sid)}
      />
    </div>
  );
};

export const App: React.FC = () => {
  const [dataset, setDataset] = useState<MathDataset | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch(`${import.meta.env.BASE_URL}data/math106.json?v=20261225b`, { cache: 'no-cache' })
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json() as Promise<MathDataset>;
      })
      .then(setDataset)
      .catch((err) => setError(String(err)));
  }, []);

  if (error) {
    return (
      <div className="flex min-h-screen items-center justify-center p-6 text-center text-rose-700">
        Failed to load MATH 106 dataset: {error}
      </div>
    );
  }

  if (!dataset) {
    return (
      <div className="flex min-h-screen items-center justify-center p-6 text-center text-sm font-semibold text-teal-800">
        جاري تحميل بيانات المقرر (564 سؤال · 105 مهارة)...
      </div>
    );
  }

  return (
    <ProgressProvider>
      <AppInner dataset={dataset} />
    </ProgressProvider>
  );
};

export default App;
