# Phase 2 — full OSCE study-depth upgrade, 30 December 2026
Base: study-depth-benchmark-v1 (0826d80cfe4a0fd03b5fef291f3cb9c970e77ac8).

## Coverage
- 39 additional original, case-specific study notes: all 41 active OSCE stations, plus the existing chest pain MEQ benchmark.
- Six clinical sections for every new OSCE (recognition, focused history, exam, investigation, management, Thai communication), plus exact scripted examination and test findings and staged manikin sequences where supplied.
- All 1,365 OSCE rubric criteria mapped by stable ID and original weight, with explicit minimum credit and insufficient response. Custom-written rules prioritize safety, clinical decisions, specific examinations and compound criteria; direct history rules use authored fact/question/response; remaining already-specific checklist items use the exact original criterion and mode/stage expectations. The guide is not an official examiner key or a new scoring engine.
- Notes library search, format and ward filters, 9-card pagination, priority emergency topics first. Available before practice. Study screens reveal answers; timed and unsealed practice screens do not.
- Existing scoring, weights, clinical scripts, paper editions, backup/history and MEQ bank unchanged. New MEQ submarks and automatic semantic scoring remain Phase 3.
- Source selection based on the existing local exam-source audit and case reference shelf; high-risk current guidance cross-checked (e.g. AHA/AAP 2025, GINA 2026, CDC nPEP 2025, WHO/NICE meningitis, AAP bilirubin, CDC EBM). Notes are synthesized educational aids, not verbatim exam or guideline excerpts. Not every guideline was independently rechecked in full. Clinician/exam educator validation before production is recommended.

## Regression
Run all *.test.cjs. New osce-depth.test.cjs checks all 41 stations, all 1,365 rubric criteria, exact custom-rule IDs, search, every mode, old editions, no mark leakage in timed exams, untouched scoring and offline assets.

Desktop smoke testing revealed the pre-existing notes grid placed the new library in a narrow left column. The library now spans the full desktop width, and standard review filters/list remain below.
