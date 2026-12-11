import React from 'react';
import {
  BookOpen,
  BookOpenCheck,
  CalendarCheck2,
  GitBranch,
  GraduationCap,
  LayoutDashboard,
  X,
} from 'lucide-react';
import type { ActiveTab } from '../types';
import { getText } from '../i18n';
import { useProgressStore } from '../store/useProgressStore';

interface NavShellProps {
  activeTab: ActiveTab;
  onSelectTab: (tab: ActiveTab) => void;
  mobileSidebarOpen: boolean;
  onCloseMobileSidebar: () => void;
  children: React.ReactNode;
}

export const NavShell: React.FC<NavShellProps> = ({
  activeTab,
  onSelectTab,
  mobileSidebarOpen,
  onCloseMobileSidebar,
  children,
}) => {
  const { state } = useProgressStore();
  const t = getText(state.settings.lang);

  const items: { id: ActiveTab; label: string; icon: React.ReactNode }[] = [
    { id: 'dashboard', label: t.nav.dashboard, icon: <LayoutDashboard className="h-5 w-5" /> },
    { id: 'study', label: t.nav.study, icon: <BookOpenCheck className="h-5 w-5" /> },
    { id: 'tree', label: t.nav.tree, icon: <GitBranch className="h-5 w-5" /> },
    { id: 'plan', label: t.nav.plan, icon: <CalendarCheck2 className="h-5 w-5" /> },
    { id: 'exams', label: t.nav.exams, icon: <GraduationCap className="h-5 w-5" /> },
  ];

  const renderNavButtons = (closeAfter = false) =>
    items.map((item) => {
      const active = activeTab === item.id;
      return (
        <button
          key={item.id}
          type="button"
          onClick={() => {
            onSelectTab(item.id);
            if (closeAfter) onCloseMobileSidebar();
          }}
          className={`flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition ${
            active
              ? 'bg-teal-800 text-white shadow-sm'
              : 'text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
          }`}
        >
          {item.icon}
          <span>{item.label}</span>
        </button>
      );
    });

  return (
    <div className="mx-auto flex max-w-7xl flex-col md:flex-row md:gap-5 md:px-5 md:py-5">
      {/* Desktop Sidebar */}
      <aside className="hidden w-60 shrink-0 md:block">
        <nav className="sticky top-20 space-y-1.5 rounded-2xl border border-slate-200 bg-white p-2.5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          {renderNavButtons(false)}
        </nav>
      </aside>

      {/* Mobile Slide-Out Sidebar (same sidebar as desktop) */}
      {mobileSidebarOpen && (
        <div className="fixed inset-0 z-50 flex md:hidden">
          <div
            className="fixed inset-0 bg-slate-950/50 backdrop-blur-sm"
            onClick={onCloseMobileSidebar}
          />
          <aside className="relative z-10 flex h-full w-72 max-w-[82vw] flex-col border-e border-slate-200 bg-white p-4 shadow-2xl dark:border-slate-800 dark:bg-slate-900">
            <div className="mb-4 flex items-center justify-between border-b border-slate-200 pb-3 dark:border-slate-800">
              <div className="flex items-center gap-2.5">
                <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-teal-800 text-white">
                  <BookOpen className="h-4 w-4" />
                </span>
                <div>
                  <div dir="ltr" className="math-ltr text-sm font-bold text-teal-900 dark:text-teal-300">
                    {t.appName}
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">{t.appSub}</div>
                </div>
              </div>
              <button
                type="button"
                onClick={onCloseMobileSidebar}
                aria-label="Close"
                className="rounded-lg p-1 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <nav className="space-y-1.5">{renderNavButtons(true)}</nav>
          </aside>
        </div>
      )}

      {/* Main Content */}
      <main className="min-w-0 flex-1 px-3 py-4 pb-6 md:px-0 md:py-0 md:pb-8">{children}</main>

      {/* Mobile Bottom Navigation */}
      <nav className="fixed bottom-0 inset-x-0 z-30 grid grid-cols-5 border-t border-slate-200 bg-white/95 backdrop-blur dark:border-slate-800 dark:bg-slate-900/95 md:hidden">
        {items.map((item) => {
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectTab(item.id)}
              className={`flex flex-col items-center justify-center gap-0.5 py-2 text-[10px] font-semibold transition ${
                active ? 'text-teal-700 dark:text-teal-400' : 'text-slate-500 dark:text-slate-400'
              }`}
            >
              {item.icon}
              <span className="truncate max-w-full px-1">{item.label}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
};
