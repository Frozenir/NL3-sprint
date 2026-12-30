# Version 3 practice marking (Phase 4)

## Scope

New simulator attempts only, on current active papers. Existing in-progress and saved attempts retain their original marking behavior. Clinical content, paper timings, score maxima and original case IDs are unchanged. The version field is separate from the existing rubricVersion: 2.

- 40 active MEQ papers, 253 questions, 1,534 criterion blocks, with scored parts for 160 existing author-defined subdivisions.
- A component earns its existing proportional weight; it does not add to the original total. Parent checkboxes cannot double count. Blank responses cannot earn components.
- 56 authored safety warnings now support manual exclusion of their associated criterion, with an undoable checkbox. No automatic penalty or negative score.
- A limited offline bilingual cue lexicon helps find candidate-written evidence; six explicitly scoped MEQ contradiction prompts ask for manual inspection. None of these prompts award or deduct marks. OSCE fallback cues respect candidate role, reporting channel and prerequisite facts. Existing OSCE checklist scoring is unchanged.
- Review score, page subtotal, saved skill performance and missed-component feedback use the same score function. For new MEQ attempts, question-based mixed-domain labels replace the legacy page-order heuristic.
- Study walkthroughs remain read-only. Timed examinations never expose the review controls before the end; guided feedback remains gated by submission.

## Calibration

The author-defined component weights and safety criteria build on the previous source-calibrated educational rubric (see MEQ-RUBRIC-CALIBRATION.md). No official or confidential examiner key is represented or published. The limited literal/alias matcher is not an automatic semantic examiner; it cannot reliably infer a clinical intention, correct dose or contraindication from arbitrary prose. Self-marking remains essential, and clinical expert validation is still needed.

## Acceptance checks

Run `node marking-engine.test.cjs` from the project root. This covers all active papers, legacy behavior, independent weights, subtotal and saved score consistency, blank answer rules, safety override, backup restoration, guided/timed reveal gating, invalid/stale event rejection, OSCE evidence-stage constraints and negation. Run the existing MEQ/OSCE depth and study benchmark regression suites as well. Complete a real browser/device acceptance pass before releasing to production.
