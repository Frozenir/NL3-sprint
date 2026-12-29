# NL3 Sprint — expansion freeze and quality checkpoint
**28 December 2026 · clinical pilot branch**

## Decision
Complete the last planned expansion (m38–m40 and o31–o33), then freeze content growth. Do not merge to main or perform the full visual redesign. Release is a working study pilot, not an independently validated medical education product.

## Bank after expansion
| Metric | Previous | Current |
|---|---:|---:|
| MEQ cases | 37 | 40 |
| OSCE stations | 30 | 33 |
| Total | 67 | 73 |
| Confirmed historical topic-format gaps | 117 | 113 |
| Numbered Council rows with partial targeted practice | 123/597 | 132/597 |
| Council row-format gaps | 956 | 939 |

Coverage links mean partial targeted training, not full competency. The indexed 2567 Council standards apply to entrants from 2567; applicability to an earlier cohort needs confirmation. Historical recall is evidence of past topics only, not a prediction or reproduction of official exam content.

## What was checked and corrected
- All 40 written cases: unique IDs, questions/pages, positive timing and score allocation, criterion weights matching question marks, reference keys and result structure. All 18 expanded eight-page MEQs are 27 minutes/100 practice marks and their timed flow, locked responses and feedback gating are exercised by integration checks.
- All 33 stations: actor/profile integrity, unique rubric keys, valid regex, empty transcript gets zero. Regression suite exercises 65 original bilingual question examples; additional targeted replay of SBO, severe asthma and LP verifies scoped responses, fixed findings and candidate-only evidence. LP requires six pre-procedure checks, has no pre-procedure CSF result, blocks a negated attempt, and gates interpretation on actually requested data. This is verbal practice only.
- All 73 reference keys and HTTPS link formats, explicit verified Council row links and recall case links, all index JS/CSS cached. This is a structural reference check, not verification that every link resolves or every statement aligns with the current guideline.
- Guideline-targeted clinical review: Graves (ETA + Thai reference), AF and decompensated HFrEF (ESC 2024/2026), risk of bacterial keratitis (AAO PPP), ASBO (WSES Bologna), acute asthma (GINA 2026 full report, including acute care oxygen target 92–95%) and suspected meningitis/LP safety (WHO 2025, NICE NG240). These sources support the new educational cases; relevant Thai hospital protocols and drug choices remain contextual.
- Corrected older asthma treatment criterion to specify the 2026 adult/adolescent target; critically ill asthma station does not invent a post-treatment response. Corrected false-positive negated new case diagnoses in selected rubrics. Corrected misleading domain grouping of MEQ pages in mixed emergency and new cases; question domains describe the dominant or combined skill rather than assuming page order.
- No content copied from private past-exam papers. All scenarios, patients, reports and locally weighted criteria are synthetic. No private source PDF, personal progress or transcript is committed.

## Reproducible checks
Run from the app directory:
- node clinical-engine.test.cjs — 146 passing (65 question sample checks; 459 structured facts; 1,138 rubric criteria)
- node upgrade.test.cjs — 85 passing (timed pilot MEQs, review, storage, planner, simulated stage checks)
- node quality-audit.test.cjs — 80 passing (73 case-specific integrity checks plus structural and targeted behavior checks)
- Total 311 automated checks. These check overlapping aspects of the system, not 311 distinct clinically verified claims.

## Remaining release gates (in order)
1. **Clinical review:** independent clinician to review every case, particularly time-sensitive emergencies, dosing, clinical contraindications, Thai/local practice and bilingual accepted variants. The current pass is targeted/risk-based and automated structural; it does not certify the older content or official scoring. For the review, use a log of case ID, issue, source/date, correction and reviewer approval. Do not treat provisional keyword matches as verified competency.
2. **Actual learner workflow:** use the pilot for a full mixed mock (unseen timed stations and cases), audit candidate transcript/score discrepancies and missing realistic questions; test timer behavior when tab hidden, refresh/resume, save/review and offline. Headless Chrome launch in the restricted execution environment exited before rendering (status 134); no Mac or iPhone real-browser/device test was completed. Check Safari/Chrome on 14-inch MacBook; Safari on iPhone, focus/keyboard, scroll, text size, localStorage and cache update.
3. **Learning workflow/launch readiness:** verify daily study and error-revision queue prioritizes weak/urgent topics and distinguishes verified marks from suggested ones; agree on acceptance criteria with learner. Only then plan the full UX/UI revision using actual usage. Publish/merge to main only after explicit approval.
4. **Resume focused expansion:** prioritize gaps exposed by actual mock performance and clinically reviewed Council/recall mappings, not raw case count. Keep total expansion small and repeat this freeze/checkpoint each batch.

Current recommendation: pause new cases, use the 73-case pilot and resolve validation defects before broadening it further.

## Phase 9 follow-up

The content freeze remains unchanged. See [CLINICAL-VALIDATION.md](CLINICAL-VALIDATION.md) for the 73-case desk review, focused guideline corrections and explicit source-review levels. The prior 311 checks are now **320 passing** (146 clinical engine, 85 upgrade, 89 quality checkpoint). Nine focused checks cover denied requests, staged diagnoses, safe disclosure, seizure counseling, resuscitation dosing, neonatal jaundice, and references. Independent clinician review, real-device pilot and stable release remain open.

## Phase 10 follow-up

[Functional mock and QA checkpoint](FUNCTIONAL-MOCK-QA.md) documents 94 additional controlled-clock regression checks and isolated real-browser workflows, including all 73 cases, full 8-case/10-station mock circuits, feedback locking, recovery, backup and score handling. **414 total automated passes**. Live Mac browser smoke and phone-sized viewport test completed; physical device, optional model, human mock timing and independent clinician sign-off remain open. Bank and coverage unchanged.

## Phase 10.5 follow-up

The external review findings were addressed in a dedicated reliability checkpoint. See [RELIABILITY-QA.md](RELIABILITY-QA.md) for scope, automated checks, and limits. Independent clinical sign-off and real-device checks are still required.
