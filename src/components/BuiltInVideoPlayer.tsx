import React, { useEffect } from 'react';
import { BookOpenCheck, ExternalLink, PlayCircle, X } from 'lucide-react';
import type { Lang, SkillData } from '../types';
import { getText } from '../i18n';
import { MathText } from './MathText';

export function extractYouTubeId(url?: string): string | null {
  if (!url) return null;
  const trimmed = url.trim();
  const watchMatch = trimmed.match(/[?&]v=([A-Za-z0-9_-]{11})/);
  if (watchMatch) return watchMatch[1];
  const shortMatch = trimmed.match(/youtu\.be\/([A-Za-z0-9_-]{11})/);
  if (shortMatch) return shortMatch[1];
  const embedMatch = trimmed.match(/youtube(?:-nocookie)?\.com\/embed\/([A-Za-z0-9_-]{11})/);
  if (embedMatch) return embedMatch[1];
  return null;
}

interface BuiltInVideoFrameProps {
  skill: SkillData;
  lang: Lang;
  autoplay?: boolean;
}

export const BuiltInVideoFrame: React.FC<BuiltInVideoFrameProps> = ({
  skill,
  lang,
  autoplay = false,
}) => {
  const t = getText(lang);
  const videoId = extractYouTubeId(skill.videoUrl);
  if (!videoId || !skill.videoUrl) return null;

  const embedSrc = `https://www.youtube.com/embed/${videoId}?rel=0&modestbranding=1${
    autoplay ? '&autoplay=1' : ''
  }`;

  return (
    <div
      data-built-in-video={skill.id}
      className="overflow-hidden rounded-xl border border-slate-200 bg-slate-950 shadow-sm dark:border-slate-700"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 bg-slate-900 px-3 py-2 text-xs text-slate-200">
        <div className="flex min-w-0 items-center gap-2">
          <PlayCircle className="h-4 w-4 shrink-0 text-rose-400" />
          <span className="truncate font-semibold text-white" dir="ltr">
            {skill.videoTitle || `Skill ${skill.id}`}
          </span>
          {skill.videoMatchType && (
            <span className="hidden rounded bg-slate-800 px-1.5 py-0.5 text-[10px] font-semibold text-slate-300 sm:inline">
              {skill.videoMatchType === 'exact' ? t.study.videoMatchExact : t.study.videoMatchTopic}
            </span>
          )}
        </div>
        <a
          href={skill.videoUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-slate-700 bg-slate-800 px-2 py-1 text-[11px] font-semibold text-slate-200 transition hover:bg-slate-700"
        >
          <span>YouTube</span>
          <ExternalLink className="h-3 w-3" />
        </a>
      </div>
      <div className="relative aspect-video w-full bg-black">
        <iframe
          key={`${skill.id}-${videoId}`}
          src={embedSrc}
          title={skill.videoTitle || `Skill ${skill.id} - The Organic Chemistry Tutor`}
          className="h-full w-full border-0"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          referrerPolicy="strict-origin-when-cross-origin"
          allowFullScreen
        />
      </div>
    </div>
  );
};

interface SkillVideoModalProps {
  skill: SkillData | null;
  lang: Lang;
  onClose: () => void;
  onOpenSkill: (skillId: string) => void;
}

export const SkillVideoModal: React.FC<SkillVideoModalProps> = ({
  skill,
  lang,
  onClose,
  onOpenSkill,
}) => {
  const t = getText(lang);

  useEffect(() => {
    if (!skill) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        onClose();
      }
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [skill, onClose]);

  if (!skill || !skill.videoUrl) return null;

  return (
    <div
      id="skill-video-modal"
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5"
    >
      <div
        className="fixed inset-0 bg-slate-950/75 backdrop-blur-sm"
        onClick={onClose}
      />
      <div className="relative z-10 w-full max-w-4xl overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-700 dark:bg-slate-900">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 px-4 py-3 dark:border-slate-800">
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-1.5 text-xs">
              <span dir="ltr" className="rounded bg-teal-800 px-2 py-0.5 font-mono font-bold text-white">
                Skill {skill.id}
              </span>
              <span className="font-bold text-rose-700 dark:text-rose-400">
                The Organic Chemistry Tutor
              </span>
            </div>
            <MathText
              text={skill.title}
              block
              className="mt-1 truncate text-sm font-bold text-slate-900 dark:text-white"
            />
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={() => {
                const sid = skill.id;
                onClose();
                onOpenSkill(sid);
              }}
              className="inline-flex items-center gap-1.5 rounded-lg bg-teal-800 px-3 py-1.5 text-xs font-bold text-white transition hover:bg-teal-900"
            >
              <BookOpenCheck className="h-3.5 w-3.5" />
              <span>{t.plan.openSkill}</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label={t.backup.close}
              className="rounded-lg border border-slate-200 p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-800 dark:border-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="bg-slate-950 p-2 sm:p-4">
          <BuiltInVideoFrame skill={skill} lang={lang} autoplay={true} />
        </div>
      </div>
    </div>
  );
};
