# MATH 106 — منصة المذاكرة التفاعلية (Integral Calculus)

An interactive, bilingual (**Arabic RTL default** + optional **English toggle**, with strictly **LTR KaTeX mathematics**) study hub for King Saud University **MATH 106 (Integral Calculus)**.

Live GitHub Pages target: `https://ayazashy.github.io/math106/`

## Features
- **Student Progress Dashboard:** Live readiness gauges for **Final Exam Weighted Priority**, **Midterm 1 (`4.1`–`6.8`)**, **Midterm 2 (`6.9`–`7.7`)**, and **Applications (`5.1`–`9.4`)**, daily study streak, quick review queues, and a 25-section mastery grid.
- **Interactive Study & Line-by-Line Solver (`564` Questions · `105` Skills):**
  - Switch between **Final Priority (`Tier 1–4`)** and **Syllabus Order (`4.1`–`9.4`)**.
  - Zero-background concept explanations linked to Dr. Tariq AlFadhel (`د. طارق الفضل.pdf`), interactive Full-Mark Grading Checklists, Common Pitfalls, and embedded Section `7.3` right-triangle SVGs & `47` region/polar plots.
  - Progressive reveal (**Hint → Next Step → Full Solution**), interactive MCQs, self-rating (`Mastered / Review / Hard`), bookmarks, and personal sticky notes.
- **Custom Study Plan Builder:** Auto-generate a balanced day-by-day schedule prioritized by Final Exam repeat frequency (with 1-click **"Shift unfinished tasks to tomorrow"**) or build custom skill playlists.
- **Exams & Reference:** **Blind Recognition Drills** (skill name hidden), all **21 Archived Past Finals (`1434`–`1446`)**, and a **Searchable Quick Formula Sheet**.
- **100% Local Storage + Export/Import:** Auto-saved locally in `localStorage` with JSON file Export/Import (**Merge** or **Replace**) and Copy/Paste Sync Codes.
- **Offline PDF Guides:** Direct downloads included in `public/downloads/`.

## Local Development

```bash
npm install
npm run dev
npm run build
```

## GitHub Pages Deployment
Included workflow `.github/workflows/deploy.yml` builds and publishes `./dist` automatically on push to `main`. In GitHub repository settings, enable **Settings → Pages → Build and deployment → Source: GitHub Actions**.
