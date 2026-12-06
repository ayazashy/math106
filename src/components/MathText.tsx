import React, { useMemo } from 'react';
import katex from 'katex';

interface MathTextProps {
  text: string;
  block?: boolean;
  className?: string;
}

type Segment =
  | { type: 'text'; value: string }
  | { type: 'bold'; value: string }
  | { type: 'code'; value: string }
  | { type: 'inlineMath'; value: string }
  | { type: 'displayMath'; value: string };

function tokenizeRichMath(input: string): Segment[] {
  const segments: Segment[] = [];
  let i = 0;
  const n = input.length;
  let textBuf = '';

  const flushText = () => {
    if (textBuf) {
      // Split **bold** and `code` inside plain text buffer
      const pattern = /(\*\*[^*]+\*\*|`[^`]+`)/g;
      let lastIdx = 0;
      let m: RegExpExecArray | null;
      while ((m = pattern.exec(textBuf)) !== null) {
        if (m.index > lastIdx) {
          segments.push({ type: 'text', value: textBuf.slice(lastIdx, m.index) });
        }
        const tok = m[0];
        if (tok.startsWith('**')) {
          segments.push({ type: 'bold', value: tok.slice(2, -2) });
        } else {
          segments.push({ type: 'code', value: tok.slice(1, -1) });
        }
        lastIdx = m.index + tok.length;
      }
      if (lastIdx < textBuf.length) {
        segments.push({ type: 'text', value: textBuf.slice(lastIdx) });
      }
      textBuf = '';
    }
  };

  while (i < n) {
    if (input[i] === '$' && (i === 0 || input[i - 1] !== '\\')) {
      const isDisplay = i + 1 < n && input[i + 1] === '$';
      const delimLen = isDisplay ? 2 : 1;
      let j = i + delimLen;
      let closeIdx = -1;
      while (j < n) {
        if (input[j] === '$' && input[j - 1] !== '\\') {
          if (isDisplay && j + 1 < n && input[j + 1] === '$') {
            closeIdx = j;
            break;
          }
          if (!isDisplay) {
            closeIdx = j;
            break;
          }
        }
        j++;
      }
      if (closeIdx !== -1) {
        flushText();
        const tex = input.slice(i + delimLen, closeIdx);
        segments.push({
          type: isDisplay ? 'displayMath' : 'inlineMath',
          value: tex,
        });
        i = closeIdx + delimLen;
        continue;
      }
    }
    textBuf += input[i];
    i++;
  }
  flushText();
  return segments;
}

export const MathText: React.FC<MathTextProps> = React.memo(({ text, block = false, className = '' }) => {
  const segments = useMemo(() => tokenizeRichMath(text || ''), [text]);

  const content = segments.map((seg, idx) => {
    if (seg.type === 'text') {
      return <React.Fragment key={idx}>{seg.value}</React.Fragment>;
    }
    if (seg.type === 'bold') {
      return (
        <strong key={idx} className="font-semibold text-slate-900 dark:text-white">
          {seg.value}
        </strong>
      );
    }
    if (seg.type === 'code') {
      return (
        <code
          key={idx}
          dir="ltr"
          className="math-ltr inline-block rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[0.88em] text-teal-800 dark:bg-slate-800 dark:text-teal-300"
        >
          {seg.value}
        </code>
      );
    }
    if (seg.type === 'displayMath') {
      let html = '';
      try {
        html = katex.renderToString(seg.value, { displayMode: true, throwOnError: false, strict: false });
      } catch {
        html = seg.value;
      }
      return (
        <div
          key={idx}
          dir="ltr"
          className="math-ltr katex-display my-2 w-full overflow-x-auto text-center"
          dangerouslySetInnerHTML={{ __html: html }}
        />
      );
    }
    // inlineMath: stay genuinely inline (no inline-block / overflow box clipping!)
    let html = '';
    try {
      html = katex.renderToString(seg.value, { displayMode: false, throwOnError: false, strict: false });
    } catch {
      html = seg.value;
    }
    return (
      <span
        key={idx}
        dir="ltr"
        className="math-ltr inline mx-0.5"
        dangerouslySetInnerHTML={{ __html: html }}
      />
    );
  });

  if (block) {
    return (
      <div dir="ltr" className={`math-ltr text-left leading-[1.85] ${className}`}>
        {content}
      </div>
    );
  }
  return <span className={className}>{content}</span>;
});

MathText.displayName = 'MathText';

export const DisplayFormula: React.FC<{ tex: string }> = React.memo(({ tex }) => {
  const html = useMemo(() => {
    try {
      return katex.renderToString(tex, { displayMode: true, throwOnError: false, strict: false });
    } catch {
      return tex;
    }
  }, [tex]);

  return (
    <div
      dir="ltr"
      className="math-ltr katex-display rounded-lg border border-sky-200/80 bg-white px-3 py-2 text-center shadow-sm dark:border-slate-700 dark:bg-slate-900"
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
});

DisplayFormula.displayName = 'DisplayFormula';
