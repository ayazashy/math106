import json
import os
import re
import shutil
import sys
from collections import defaultdict

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SCRATCH = os.environ.get("MATH106_SRC_DIR", os.path.join(ROOT, "data_src"))
sys.path.insert(0, SCRATCH)

import taxonomy
import title_map
import tax_overrides
import tariq_mapping
import diagrams
import render_helpers
import q_mid1_part1
import q_mid1_part2a
import q_mid1_part2b
import q_mid2_part1
import q_mid2_part2a
import q_mid2_part2b
import q_final_part

RECENT_FINALS = {
    "1442-1-final", "1443-1-final", "1443-3-final", "1444-1-final",
    "1445-1-final", "1445-2-final", "1446-1-final", "1446-2-final",
}

def scope_of(part_str):
    if part_str.startswith("PART I:"):
        return "mid1"
    if part_str.startswith("PART II:"):
        return "mid2"
    return "apps"

def exam_sort_key(exam_str):
    m = re.match(r"(\d+)-(\d+)", exam_str)
    if m:
        return (-int(m.group(1)), -int(m.group(2)), exam_str)
    return (0, 0, exam_str)

def parse_mcq(problem, answer):
    """
    Extract MCQ options (a)..(d) ONLY when all four markers appear outside $...$ math mode
    in ascending order and `answer` starts with (a)/(b)/(c)/(d).
    """
    ans_m = re.match(r"^\s*\(([a-d])\)", answer.strip(), re.I)
    if not ans_m:
        return None
    correct = ans_m.group(1).lower()

    # Build mask of positions outside $...$
    n = len(problem)
    outside = [True] * n
    in_math = False
    i = 0
    while i < n:
        if problem[i] == "$" and (i == 0 or problem[i - 1] != "\\"):
            outside[i] = False
            in_math = not in_math
        elif in_math:
            outside[i] = False
        i += 1

    markers = {}
    for ch in ("a", "b", "c", "d"):
        pat = f"({ch})"
        pos = 0
        found = -1
        while True:
            idx = problem.find(pat, pos)
            if idx == -1:
                break
            if outside[idx] and (idx + 3 < n and problem[idx + 3] in (" ", "$")):
                found = idx
                break
            pos = idx + 1
        if found == -1:
            return None
        markers[ch] = found

    if not (markers["a"] < markers["b"] < markers["c"] < markers["d"]):
        return None

    stem = problem[:markers["a"]].strip()
    opts = []
    keys = ["a", "b", "c", "d"]
    for idx_k, ch in enumerate(keys):
        start = markers[ch] + 3
        end = markers[keys[idx_k + 1]] if idx_k < 3 else n
        txt = problem[start:end].strip()
        if idx_k == 3 and txt.endswith(".") and not txt.endswith(".."):
            txt = txt[:-1].strip()
        opts.append({"key": ch, "text": txt})

    if any(not o["text"] for o in opts):
        return None
    return {"stem": stem, "options": opts, "correct": correct}

def slugify(s):
    return re.sub(r"[^a-zA-Z0-9]+", "-", s).strip("-").lower()

def main():
    pub_fig = os.path.join(ROOT, "public", "figures")
    pub_dl = os.path.join(ROOT, "public", "downloads")
    pub_data = os.path.join(ROOT, "public", "data")
    os.makedirs(pub_fig, exist_ok=True)
    os.makedirs(pub_dl, exist_ok=True)
    os.makedirs(pub_data, exist_ok=True)

    # 1. Copy all figures (SVGs + PNGs)
    fig_count = 0
    for fn in os.listdir(diagrams.FIG_DIR):
        if fn.lower().endswith((".png", ".svg")):
            shutil.copy2(os.path.join(diagrams.FIG_DIR, fn), os.path.join(pub_fig, fn))
            fig_count += 1

    # 2. Copy downloadable PDFs
    dl_specs = [
        ("MATH 106 Master Skills Complete Guide.pdf", "MATH-106-Master-Skills-Complete-Guide.pdf", 381),
        ("MATH 106 Final Exam Priority Study Guide.pdf", "MATH-106-Final-Exam-Priority-Study-Guide.pdf", 247),
    ]
    downloads_meta = []
    for src_name, dst_name, pages in dl_specs:
        src_p = os.path.join(ROOT, src_name)
        dst_p = os.path.join(pub_dl, dst_name)
        assert os.path.exists(src_p), f"Missing PDF: {src_p}"
        shutil.copy2(src_p, dst_p)
        sz_mb = round(os.path.getsize(dst_p) / (1024 * 1024), 2)
        downloads_meta.append({"srcName": src_name, "fileName": dst_name, "sizeMb": sz_mb, "pages": pages})

    # 3. Collect all 564 questions
    all_raw_qs = (
        q_mid1_part1.QUESTIONS
        + q_mid1_part2a.QUESTIONS
        + q_mid1_part2b.QUESTIONS
        + q_mid2_part1.QUESTIONS
        + q_mid2_part2a.QUESTIONS
        + q_mid2_part2b.QUESTIONS
        + q_final_part.QUESTIONS
    )
    assert len(all_raw_qs) == 564, f"Expected 564 questions, got {len(all_raw_qs)}"

    # Build skill-to-section & scope lookup
    skill_meta = {}
    sections_out = []
    for sec in taxonomy.SECTIONS:
        sc = scope_of(sec["part"])
        s_ids = []
        for sk in sec["skills"]:
            s_ids.append(sk["id"])
            skill_meta[sk["id"]] = (sec, sk, sc)
        sections_out.append({
            "id": sec["section"],
            "part": sec["part"],
            "scope": sc,
            "title": sec["title"],
            "booklet": sec["booklet"],
            "totalQs": sec["total_qs"],
            "priority": sec["priority"],
            "exam": sec["exam"],
            "skillIds": s_ids,
        })

    qs_by_skill = defaultdict(list)
    final_by_skill = defaultdict(list)
    used_ids = {}
    questions_out = []
    mcq_count = 0

    for q in all_raw_qs:
        sid = q["skill"]
        sec, _, sc = skill_meta[sid]
        base_id = f"{slugify(sid)}__{slugify(q['booklet'])}__{slugify(q['exam'])}"
        if base_id in used_ids:
            used_ids[base_id] += 1
            qid = f"{base_id}_{used_ids[base_id]}"
        else:
            used_ids[base_id] = 1
            qid = base_id

        is_final = "final" in q["exam"].lower()
        is_recent = q["exam"] in RECENT_FINALS
        mcq = parse_mcq(q["problem"], q["answer"])
        if mcq:
            mcq_count += 1

        expanded_steps = [render_helpers.expand_step_lines(st) for st in q["steps"]]
        fig_file = diagrams.FIGURE_FOR_BOOKLET.get(q["booklet"], None)
        if fig_file:
            assert os.path.exists(os.path.join(pub_fig, fig_file)), f"Missing figure {fig_file}"

        q_obj = {
            "id": qid,
            "skillId": sid,
            "section": sec["section"],
            "scope": sc,
            "booklet": q["booklet"],
            "exam": q["exam"],
            "isFinal": is_final,
            "isRecentFinal": is_recent,
            "problem": q["problem"],
            "mcq": mcq,
            "steps": expanded_steps,
            "answer": q["answer"],
            "figure": fig_file,
        }
        questions_out.append(q_obj)
        qs_by_skill[sid].append(q_obj)
        if is_final:
            final_by_skill[sid].append(q_obj)

    assert len({q["id"] for q in questions_out}) == 564, "Duplicate question IDs generated"

    # Rank skills for Final Priority (exact tie-breaker as build_final_guide.py)
    skill_records = []
    for sec in taxonomy.SECTIONS:
        sc = scope_of(sec["part"])
        for sk in sec["skills"]:
            sid = sk["id"]
            tit = title_map.TITLE_MAP.get(sid, sk["title"])
            trig, strat = tax_overrides.OVERRIDES[sid]
            tariq = tariq_mapping.TARIQ_SKILL_GUIDE[sid]
            all_list = qs_by_skill[sid]
            f_list = final_by_skill[sid]
            f_cnt = len(f_list)
            d_fin = len({x["exam"] for x in f_list})
            r_cnt = sum(1 for x in f_list if x["isRecentFinal"])
            d_rec = len({x["exam"] for x in f_list if x["isRecentFinal"]})
            if f_cnt >= 5:
                tier = 1
            elif f_cnt >= 3:
                tier = 2
            elif f_cnt == 2:
                tier = 3
            elif f_cnt == 1:
                tier = 4
            else:
                tier = 0
            skill_records.append({
                "id": sid,
                "section": sec["section"],
                "scope": sc,
                "title": tit,
                "bookletRef": sk["booklet_ref"],
                "trigger": trig,
                "strategy": strat,
                "formulas": sk["formulas"],
                "tariqRef": tariq["tariq_ref"],
                "beginnerIntro": tariq["beginner_intro"],
                "fullMarkChecklist": tariq["full_mark_checklist"],
                "commonPitfalls": tariq["common_pitfalls"],
                "svgFile": diagrams.SKILL_SVG_MAP.get(sid, None),
                "allCount": len(all_list),
                "finalCount": f_cnt,
                "distinctFinals": d_fin,
                "recentCount": r_cnt,
                "distinctRecent": d_rec,
                "finalTier": tier,
                "finalRank": None,
            })

    final_ranked = sorted(
        [s for s in skill_records if s["finalCount"] > 0],
        key=lambda s: (-s["finalCount"], -s["distinctRecent"], -s["distinctFinals"], s["id"]),
    )
    rank_map = {s["id"]: idx for idx, s in enumerate(final_ranked, 1)}
    for s in skill_records:
        s["finalRank"] = rank_map.get(s["id"], None)

    # Archived Past Finals (all 21 finals, newest first)
    by_final_exam = defaultdict(list)
    for q in questions_out:
        if q["isFinal"]:
            by_final_exam[q["exam"]].append(q["id"])
    past_finals = []
    for ex in sorted(by_final_exam.keys(), key=exam_sort_key):
        past_finals.append({
            "exam": ex,
            "isRecent": ex in RECENT_FINALS,
            "questionIds": by_final_exam[ex],
        })

    dataset = {
        "meta": {
            "totalQuestions": len(questions_out),
            "totalSkills": len(skill_records),
            "totalSections": len(sections_out),
            "totalFinalQuestions": sum(1 for q in questions_out if q["isFinal"]),
            "totalPastFinals": len(past_finals),
            "mcqQuestions": mcq_count,
            "recentFinals": sorted(RECENT_FINALS),
            "downloads": downloads_meta,
        },
        "sections": sections_out,
        "skills": skill_records,
        "questions": questions_out,
        "pastFinals": past_finals,
    }

    out_json = os.path.join(pub_data, "math106.json")
    with open(out_json, "w", encoding="utf-8") as f:
        json.dump(dataset, f, ensure_ascii=False, indent=2)

    print(
        f"Exported {len(questions_out)} Qs ({mcq_count} MCQs), {len(skill_records)} skills, "
        f"{len(sections_out)} sections, {len(past_finals)} past finals, {fig_count} figures -> {out_json}"
    )

if __name__ == "__main__":
    main()
