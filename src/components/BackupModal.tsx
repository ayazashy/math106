import React, { useState } from 'react';
import { Check, Copy, Download, Trash2, Upload, X } from 'lucide-react';
import { getText } from '../i18n';
import { useProgressStore } from '../store/useProgressStore';

interface BackupModalProps {
  open: boolean;
  onClose: () => void;
}

export const BackupModal: React.FC<BackupModalProps> = ({ open, onClose }) => {
  const { state, exportJson, exportSyncCode, importJson, importSyncCode, resetAll } =
    useProgressStore();
  const t = getText(state.settings.lang);
  const [mode, setMode] = useState<'merge' | 'replace'>('merge');
  const [syncText, setSyncText] = useState('');
  const [feedback, setFeedback] = useState<{ ok: boolean; msg: string } | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  if (!open) return null;

  const handleDownloadJson = () => {
    const blob = new Blob([exportJson()], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `math106-progress-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const txt = await file.text();
    const ok = importJson(txt, mode);
    setFeedback({ ok, msg: ok ? t.backup.importOk : t.backup.importErr });
    e.target.value = '';
  };

  const handleCopyCode = async () => {
    const code = exportSyncCode();
    setSyncText(code);
    try {
      await navigator.clipboard.writeText(code);
    } catch {
      // Clipboard may be restricted; code stays visible in textarea
    }
    setFeedback({ ok: true, msg: t.backup.copiedMsg });
  };

  const handleApplyCode = () => {
    const ok = importSyncCode(syncText, mode);
    setFeedback({ ok, msg: ok ? t.backup.importOk : t.backup.importErr });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-3 backdrop-blur-sm">
      <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-5 shadow-2xl dark:border-slate-700 dark:bg-slate-900">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-base font-bold text-slate-900 dark:text-white">{t.backup.title}</h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <p className="mb-4 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
          {t.backup.desc}
        </p>

        {/* Merge / Replace selector */}
        <div className="mb-4 rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-800/60">
          <div className="mb-2 text-xs font-bold text-slate-700 dark:text-slate-200">
            {t.backup.importModeLabel}
          </div>
          <div className="flex flex-col gap-1.5 text-xs">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="radio"
                name="importMode"
                checked={mode === 'merge'}
                onChange={() => setMode('merge')}
              />
              <span>{t.backup.modeMerge}</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="radio"
                name="importMode"
                checked={mode === 'replace'}
                onChange={() => setMode('replace')}
              />
              <span>{t.backup.modeReplace}</span>
            </label>
          </div>
        </div>

        {/* File Export / Import */}
        <div className="mb-4 grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={handleDownloadJson}
            className="flex items-center justify-center gap-2 rounded-xl bg-teal-800 px-3 py-2.5 text-xs font-bold text-white hover:bg-teal-900"
          >
            <Download className="h-4 w-4" />
            <span>{t.backup.downloadJson}</span>
          </button>

          <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-teal-700 px-3 py-2.5 text-xs font-bold text-teal-800 hover:bg-teal-50 dark:border-teal-500 dark:text-teal-300 dark:hover:bg-teal-950/40">
            <Upload className="h-4 w-4" />
            <span>{t.backup.uploadLabel}</span>
            <input type="file" accept=".json,application/json" onChange={handleFileUpload} className="hidden" />
          </label>
        </div>

        {/* Sync Code */}
        <div className="mb-4 space-y-2 border-t border-slate-200 pt-3 dark:border-slate-800">
          <div className="text-xs font-bold text-slate-700 dark:text-slate-200">
            {t.backup.syncCodeTitle}
          </div>
          <textarea
            dir="ltr"
            value={syncText}
            onChange={(e) => setSyncText(e.target.value)}
            placeholder={t.backup.codePlaceholder}
            rows={3}
            className="w-full rounded-xl border border-slate-300 bg-slate-50 p-2 font-mono text-xs outline-none focus:border-teal-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
          />
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handleCopyCode}
              className="flex items-center gap-1.5 rounded-lg bg-slate-800 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-900 dark:bg-slate-700"
            >
              <Copy className="h-3.5 w-3.5" />
              <span>{t.backup.generateCode}</span>
            </button>
            <button
              type="button"
              onClick={handleApplyCode}
              disabled={!syncText.trim()}
              className="flex items-center gap-1.5 rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 disabled:opacity-40 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              <Check className="h-3.5 w-3.5" />
              <span>{t.backup.applyCode}</span>
            </button>
          </div>
        </div>

        {feedback && (
          <div
            className={`mb-3 rounded-lg px-3 py-2 text-xs font-semibold ${
              feedback.ok
                ? 'bg-emerald-50 text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300'
                : 'bg-rose-50 text-rose-800 dark:bg-rose-950/50 dark:text-rose-300'
            }`}
          >
            {feedback.msg}
          </div>
        )}

        {/* Reset */}
        <div className="flex items-center justify-between border-t border-slate-200 pt-3 dark:border-slate-800">
          {!confirmReset ? (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="flex items-center gap-1.5 text-xs font-semibold text-rose-600 hover:text-rose-700"
            >
              <Trash2 className="h-4 w-4" />
              <span>{t.backup.resetBtn}</span>
            </button>
          ) : (
            <div className="flex items-center gap-2 text-xs">
              <span className="text-rose-700 dark:text-rose-400 font-semibold">{t.backup.resetConfirm}</span>
              <button
                type="button"
                onClick={() => {
                  resetAll();
                  setConfirmReset(false);
                  setFeedback({ ok: true, msg: 'Reset ✓' });
                }}
                className="rounded bg-rose-600 px-2.5 py-1 font-bold text-white"
              >
                OK
              </button>
            </div>
          )}

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-200"
          >
            {t.backup.close}
          </button>
        </div>
      </div>
    </div>
  );
};
