import fs from 'node:fs';
import path from 'node:path';
import katex from 'katex';

const dataPath = path.resolve('public/data/math106.json');
const dataset = JSON.parse(fs.readFileSync(dataPath, 'utf8'));

const errors = [];
let checkedSpans = 0;

function checkString(label, str) {
  if (!str) return;
  let i = 0;
  const n = str.length;
  while (i < n) {
    if (str[i] === '$' && (i === 0 || str[i - 1] !== '\\')) {
      const isDisplay = i + 1 < n && str[i + 1] === '$';
      const delimLen = isDisplay ? 2 : 1;
      let j = i + delimLen;
      let found = -1;
      while (j < n) {
        if (str[j] === '$' && str[j - 1] !== '\\') {
          if (isDisplay && j + 1 < n && str[j + 1] === '$') {
            found = j;
            break;
          }
          if (!isDisplay) {
            found = j;
            break;
          }
        }
        j++;
      }
      if (found === -1) {
        errors.push({ label, error: 'Unbalanced $ delimiter', snippet: str.slice(i, i + 80) });
        return;
      }
      const tex = str.slice(i + delimLen, found);
      checkedSpans++;
      try {
        katex.renderToString(tex, { displayMode: isDisplay, throwOnError: true, strict: false });
      } catch (err) {
        errors.push({ label, error: err.message, snippet: tex.slice(0, 120) });
      }
      i = found + delimLen;
    } else {
      i++;
    }
  }
}

for (const sk of dataset.skills) {
  checkString(`skill ${sk.id} title`, sk.title);
  checkString(`skill ${sk.id} trigger`, sk.trigger);
  checkString(`skill ${sk.id} strategy`, sk.strategy);
  checkString(`skill ${sk.id} intro`, sk.beginnerIntro);
  checkString(`skill ${sk.id} pitfalls`, sk.commonPitfalls);
  sk.formulas.forEach((f, idx) => {
    checkedSpans++;
    try {
      katex.renderToString(f, { displayMode: true, throwOnError: true, strict: false });
    } catch (err) {
      errors.push({ label: `skill ${sk.id} formula[${idx}]`, error: err.message, snippet: f });
    }
  });
  sk.fullMarkChecklist.forEach((c, idx) => checkString(`skill ${sk.id} checklist[${idx}]`, c));
}

for (const q of dataset.questions) {
  checkString(`q ${q.id} problem`, q.problem);
  checkString(`q ${q.id} answer`, q.answer);
  if (q.mcq) {
    checkString(`q ${q.id} mcq.stem`, q.mcq.stem);
    q.mcq.options.forEach((o) => checkString(`q ${q.id} mcq.${o.key}`, o.text));
  }
  q.steps.forEach((stepLines, sIdx) => {
    stepLines.forEach((ln, lIdx) => checkString(`q ${q.id} step[${sIdx}][${lIdx}]`, ln));
  });
}

console.log(`KaTeX verified ${checkedSpans} math expressions across ${dataset.skills.length} skills & ${dataset.questions.length} questions.`);
console.log(`Errors: ${errors.length}`);
if (errors.length > 0) {
  console.error(errors.slice(0, 15));
  process.exit(1);
}
