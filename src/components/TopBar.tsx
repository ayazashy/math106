import React, { useState } from 'react';
import {
  BookOpen,
  Download,
  FileDown,
  Globe,
  Menu,
  Moon,
  Search,
  Sun,
  Upload,
} from 'lucide-react';
import type { DownloadMeta } from '../types';
import { getText } from '../i18n';
import { useProgressStore } from '../store/useProgressStore';

interface TopBarProps {
  downloads: DownloadMeta[];
  onOpenSidebar: () => void;
  onOpenSearch: () => void;
  onOpenBackup: () => void;
  onGoDashboard: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({
  downloads,
  onOpenSidebar,
  onOpenSearch,
  onOpenBackup,
  onGoDashboard,
}) => {
  const { state, setLang, setTheme } = useProgressStore();
  const t = getText(state.settings.lang);
  const [dlOpen, setDlOpen] = useState(false);

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur dark:border-slate-800 dark:bg-slate-900/95">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-1.5 px-2.5 py-2 sm:gap-2 sm:px-5 sm:py-2.5">
        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={onOpenSidebar}
            aria-label="Menu"
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 md:hidden"
          >
            <Menu className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={onGoDashboard}
            className="flex shrink-0 items-center gap-2 text-start transition hover:opacity-85"
          >
          <span className="flex h-8 w-8 sm:h-9 sm:w-9 shrink-0 items-center justify-center rounded-xl bg-teal-800 text-white shadow-sm">
            <BookOpen className="h-4 w-4 sm:h-5 sm:w-5" />
          </span>
          <div className="leading-tight">
            <div dir="ltr" className="math-ltr whitespace-nowrap text-sm sm:text-base font-bold tracking-tight text-teal-900 dark:text-teal-300">
              {t.appName}
            </div>
            <div className="hidden text-xs text-slate-500 dark:text-slate-400 sm:block">
              {t.appSub}
            </div>
          </div>
        </button>
        </div>

        <button
          type="button"
          onClick={onOpenSearch}
          aria-label={t.topbar.searchBtn}
          className="flex min-w-0 flex-1 max-w-md items-center justify-center sm:justify-start gap-2 rounded-xl border border-slate-200 bg-slate-50 px-2 sm:px-3 py-1.5 text-sm text-slate-500 transition hover:border-teal-500 hover:bg-white dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400 dark:hover:bg-slate-800/80"
        >
          <Search className="h-4 w-4 shrink-0 text-teal-700 dark:text-teal-400" />
          <span className="hidden truncate sm:inline">{t.topbar.searchBtn}</span>
          <span dir="ltr" className="ms-auto hidden rounded bg-slate-200 px-1.5 py-0.5 text-[11px] font-mono text-slate-600 dark:bg-slate-700 dark:text-slate-300 md:inline">
            Ctrl+K
          </span>
        </button>

        <div className="flex shrink-0 items-center gap-1 sm:gap-1.5">
          {/* PDF Downloads dropdown */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setDlOpen((v) => !v)}
              title={t.topbar.downloads}
              className="flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2 py-1.5 sm:px-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              <FileDown className="h-4 w-4 text-rose-700 dark:text-rose-400" />
              <span className="hidden md:inline">{t.topbar.downloads}</span>
            </button>
            {dlOpen && (
              <>
                <div className="fixed inset-0 z-40" onClick={() => setDlOpen(false)} />
                <div className="absolute end-0 z-50 mt-2 w-80 rounded-xl border border-slate-200 bg-white p-3 shadow-xl dark:border-slate-700 dark:bg-slate-900">
                  <div className="mb-2 text-xs font-bold text-slate-500 dark:text-slate-400">
                    {t.dashboard.pdfBannerTitle}
                  </div>
                  <div className="space-y-2">
                    {downloads.map((d) => (
                      <a
                        key={d.fileName}
                        href={`${import.meta.env.BASE_URL}downloads/${d.fileName}`}
                        download={d.fileName}
                        onClick={() => setDlOpen(false)}
                        className="flex items-center justify-between gap-2 rounded-lg border border-slate-200 bg-slate-50 p-2.5 text-xs transition hover:border-teal-500 hover:bg-teal-50/60 dark:border-slate-700 dark:bg-slate-800 dark:hover:border-teal-500"
                      >
                        <div className="min-w-0">
                          <div dir="ltr" className="math-ltr truncate font-semibold text-slate-900 dark:text-white">
                            {d.srcName.replace('.pdf', '')}
                          </div>
                          <div className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                            {d.pages} p · {d.sizeMb} MB
                          </div>
                        </div>
                        <Download className="h-4 w-4 shrink-0 text-teal-700 dark:text-teal-400" />
                      </a>
                    ))}
                  </div>
                </div>
              </>
            )}
          </div>

          <button
            type="button"
            onClick={onOpenBackup}
            title={t.topbar.backup}
            className="flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2 py-1.5 sm:px-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            <Upload className="h-4 w-4 text-teal-700 dark:text-teal-400" />
            <span className="hidden lg:inline">{t.topbar.backup}</span>
          </button>

          <button
            type="button"
            onClick={() => setTheme(state.settings.theme === 'dark' ? 'light' : 'dark')}
            title={state.settings.theme === 'dark' ? t.topbar.lightMode : t.topbar.darkMode}
            aria-label={t.topbar.darkMode}
            className="rounded-lg border border-slate-200 bg-white p-1.5 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-amber-300 dark:hover:bg-slate-700"
          >
            {state.settings.theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>

          <button
            type="button"
            onClick={() => setLang(state.settings.lang === 'ar' ? 'en' : 'ar')}
            className="flex items-center gap-1 rounded-lg bg-teal-800 px-2 py-1.5 sm:px-2.5 text-xs font-bold text-white hover:bg-teal-900"
          >
            <Globe className="hidden sm:inline h-3.5 w-3.5" />
            <span>{t.topbar.switchLang}</span>
          </button>
        </div>
      </div>
    </header>
  );
};
