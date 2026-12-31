# NL3 Sprint

## NLE learning expansion (31 December 2026)

- 54 timed OSCE stations (eight new original scenarios), 64 guided OSCE topics, 466 guided OSCE questions, 54 rapid recalls, and 42 active MEQ cases (267 questions).
- All timed OSCE stations now have guided questions. The 46 added full-station drills adapt the existing educational checklists, including 1,539 independent weighted criteria. The existing 18 guided topics and point order remain unchanged.
- Fifteen practical examination and supervised manikin rehearsal checklists; staged airway, adult CPR, neonatal resuscitation and lumbar puncture learning. Manual ticks do not certify practical competency.
- Guided missed-mark review prioritizes safety and the proportion of omitted marks; matching timed OSCE findings can inform learning recommendations without changing exam history.
- Eight new cases have detailed clinical notes, Thai counselling, references and weighted checklists. Pneumothorax marking now requires separate evidence for insertion location, pain relief/conditional oxygen and travel/diving advice.
- This is original educational practice, not official examiner keys, and still requires independent clinical review. No local AI service or private source documents are bundled.
- To update the offline app, close all open NL3 Sprint tabs and reopen the website. Do not clear storage: previous attempts are retained on the same browser origin. Save a backup from Settings/My pack if desired.

## Seven new cases (30 December 2026)

- OSCE: o42 spontaneous pneumothorax, o43 subarachnoid haemorrhage, o44 acute limb ischaemia, o45 osteonecrosis of the hip, o46 congenital hypothyroidism. MEQ: m81 severe hyponatraemia, m82 childhood ITP. There are now 46 OSCE stations and 42 active MEQ papers.
- Files: `batch6-osce.js`, `batch6-meq.js`, `batch6-notes.js` (notes, marking guidance and doses). Three new pictures are listed in `media/CREDITS.md`.
- The cases are original practice material written from the listed references. No clinician has reviewed them.

## Guided study and one set of Notes (30 December 2026)

- **Guided study** (Today, or the Notes tab) has 10 step-by-step topics and 30 quick recalls for learning before a test. It never adds marks to exam records.
- **Notes** has one page for each case: Quick, Full note and Steps, with your own note above them. Search takes Thai or English. MEQ notes also list the doses to write (`meq-doses.js`, study only, not scored).
- Files: `guided-study-view.js`, `guided-expansion.js`, `study-benchmark-view.js` and their styles. They use the colour and type variables at the top of `style.css`; do not add separate colours.
- New medical text has not been reviewed by a clinician. Run every `*.test.cjs` file before a release, and change the cache name in `sw.js` when a file is added.

## v1.1 production-readiness candidate

- Preserves the desktop split-pane layout, improved investigation tables, and revised clinical content. Unknown historical details remain unknown; simulated patients do not infer absence of fever or alcohol use from missing facts, and teach-back does not imply understanding before counselling.
- New attempts use content edition 2. Records and drafts without an edition are pinned to the previously released edition 1: the 36 changed MEQ pages and earlier well-child rubric are preserved, including their exact marking weights, so old attempts can be reviewed and rescored without reinterpretation. This retains the original storage key and case IDs. The original history is educational review material, not a current clinical protocol.
- The well-child station marks DTP-HB-Hib3, OPV3 and PCV catch-up separately; bare names, generic plans and explicit negation do not auto-credit. Archived pending pills do not count towards the active 73-case pack, without deleting the underlying attempts, notes or stars.
- Run all seven suites, including node production-readiness.test.cjs, before promotion. Browser checks and additional independent clinical validation remain important.

## Full clinical realism revision

The active bank contains **40 original MEQ papers and 33 OSCE stations**. Four approved MEQ benchmark variants remain unchanged; 19 legacy papers have five case-specific stages and 17 detailed papers have revised decision-oriented tasks. All prior MEQ versions and saved answer keys remain loadable for review; new practice and ward counts use the revised versions. All 33 OSCE briefs have been revised, with restrained patient openings and targeted multilingual question recognition where applicable. Existing scoring weights and supervised manikin gates are retained.

The practice scenarios and marks are educational and fictional, not official examination papers or clinical certification. Consult Thai guidance and local protocols. Run `node --test *test.cjs` for regression checks.


NL3 Preparation website.

A browser-based study companion for Thai National Licensing Examination (NL3) preparation. Original clinical simulations, mixed Thai–English OSCE patient interactions, timed MEQ cases, detailed self-review, and local study progress.

## Getting started

The site is static HTML, CSS, and JavaScript. No server, account, API key, subscription or build step is required. Use a local web server for development (the optional model requires a secure context or localhost).

```sh
python3 -m http.server 8000
```

Open http://localhost:8000 in a browser.

## Deployment

GitHub Pages can serve this repository directly: open **Settings → Pages**, select **Deploy from a branch**, then choose **main** and **/(root)**.

## Testing

```sh
node clinical-engine.test.cjs
```

## Clinical and privacy notes

- Cases and rubrics are original educational practice scenarios, not official exam papers or marking schemes. They are not clinical decision support or a substitute for supervision or current clinical guidelines.
- Practice progress and transcripts are stored in browser local storage; they do not automatically synchronize across browsers or sites.
- The optional multilingual embedding model downloads third-party runtime/model assets and runs locally in the browser. It is experimental; the enhanced scripted engine functions without it.
- No private source documents or personal study records are included.


## Clinical pilot upgrade (2026-12-28)

- 25 MEQ cases and 17 OSCE stations. The three eight-stage MEQ cases are chest pain, prolonged pediatric fever/rash and acute abdominal pain. Each has 100 original practice marks, a concise answer, individual marking concepts and clinical rationale. Synthetic investigation reports appear only at their intended stage.
- New pediatric dehydration station; detailed tremor and breaking-bad-news debriefs.
- Written MEQ matching is a limited evidence suggestion for manual verification. It never auto-awards a point. OSCE local scoring remains provisional.
- Reviewed simulation results determine future case recommendations and missed-criterion review. Existing storage and IDs are retained.
- Local browser storage and backup remain supported. The app shell is cached for offline study on HTTPS/localhost after its first successful load; the optional external semantic model is not guaranteed offline.
- Thai/local institutional protocol checks and clinician validation are still required before claiming clinical readiness. New scores are training estimates. No raw private exam source materials are distributed.

Run both automated suites from the repository root:

```sh
node clinical-engine.test.cjs
node upgrade.test.cjs
```

## Clinical pilot phase 2 — exam intelligence and broader coverage

- 28 MEQ cases and 21 OSCE stations, including new eight-stage cases on dengue, systemic UTI with obstruction, and upper GI bleeding; new HIV exposure counselling, Parkinsonism examination, neonatal jaundice, and knee OA stations.
- Notes → Past exam topics: 426 normalized recall slots (196 MEQ, 230 OSCE), from a previously reconciled 2019–2026 study archive. Filter by format/year/topic/family, inspect uncertain records, and view format-specific recurrence heatmaps. Counts are evidence of documented recalls, not probabilities or official questions.
- A separate condensed 537-entry MCT 2567 competency reference includes approximate family mappings, source-page links, and local self-review checkboxes. Confirm which competency standard applies to your cohort.
- Family-level practice-gap views and a modest recall-based tie-breaker in case recommendations. Reviewed weaknesses and recent attempts remain the primary learning signal. No personal performance data or source document contents are included in the published dataset.
- Retains the existing visual design, storage key and original case IDs. A full UX/UI revision, clinician-led content validation, and real browser/offline/mobility testing remain later work.

## Clinical pilot phase 3 — Council competency index

- Uses the user-supplied 106-page PDF of Medical Council announcement 4/2567 as the source for the numbered clinical checklist: 84 presentations, 50 Group 1 emergencies, 155 Group 2 and 170 Group 3 disease rows, 52 investigations (511 total). English names are condensed study labels. Each row retains its existing identifier, adds its source number and PDF page, and distinguishes expectations by group. Page numbers in the original scanned framework are one less than the PDF page.
- Section 3.4 directs readers to the 25 March 2563 procedure amendment. Its numbered list contains 86 distinct procedures, with 115 level assignments because some procedures recur at later training stages. The 30 independent and 32 potentially supervised graduate-level procedures are distinguished from later-stage tasks. Repeated levels aren't additional procedures. The document heading counts (49 emergencies and 95 procedures) differ from the numbered lists; the app reports the actual indexed entries. Procedure source links use the amendment's PDF page numbering.
- The 597 numbered rows are separate from the 26 retained study aids and supporting references, which are not an exhaustive index of basic science, general care, health systems, ethics or law. The source map links to those sections. This is a clinical framework, not a complete NL3 exam blueprint. The 2567 announcement applies to entrants from academic year 2567 onward; confirm the applicable criteria for your cohort.
- Filter by source scope, category, clinical group, procedure training level, review status and targeted practice. Explicit case-to-row links represent partial practice of a topic, not a claim of complete assessment or competence. An unreviewed emergency row modestly influences selection among existing cases. Simulations never automatically check off Council competencies.
- The original storage key, 537 prior identifiers, 49 original simulations, 426 recalled slots and visual design are retained. The source PDF and private notes are not shipped. Automated model, UI-render and persistence checks are included; independent clinician validation and real-device/browser testing remain outstanding.

## Clinical pilot phase 4 — competency-driven expansion planner

- Notes → Past exam topics → **Expansion planner**. The 426 historical slots resolve to 145 distinct normalized labels (146 label/family pairs) and 177 topic-format combinations. Explicit, hand-curated associations identify relevant Council rows and existing cases without equating family membership or shared symptoms with topic-specific practice. A linked case remains partial coverage, especially for multi-condition Council rows and combined recall labels.
- The ranked recall backlog distinguishes MEQ from OSCE, reports non-uncertain and uncertain recall records separately, and distinguishes missing, related-only and targeted practice. The Council backlog offers 1,108 suggested row-format planning assignments: 511 clinical rows in each format, plus 86 procedures suggested as OSCE-style training topics. This is not an official exam blueprint or 1,108 separate competencies.
- Priority points have transparent components: Council expectation (up to 36, including a small editorial initial-resuscitation emphasis), non-uncertain recall recurrence (up to 24), recency (up to 8), no targeted case (up to 20), unchecked Council references (up to 8) and reviewed current-rubric performance (up to 12 for targeted practice or 6 for related context). Unknown performance earns zero weakness points; uncertain recalls never contribute recurrence/recency. Scores are scheduling heuristics, not calibrated probabilities or competence estimates.
- A default six-item build batch proposes two recalled-topic gaps and one otherwise unrepresented Council gap per exam format (where available). The OSCE Council slot favors a graduate-level procedure with no associated recall to help diversify proposed simulated skills. No uncertain-only recall topic is eligible for the recalled-topic slots. The exact-topic bonus in the existing adaptive practice queue is bounded and does not replace due reviews or learner performance. The batch itself is not a playable case bank.
- Export a JSON build brief with source identifiers, links, recalled counts, suggested assessment format and authoring/validation requirements. It omits personal scores, progress and transcripts, although which topics are selected depends on browser-local progress. No automatic case generation, clinical decision support, credentialing or external data transmission.
- Default unpersonalized backlog: 129 recalled topic-format gaps and 1,012 Council row-format gaps. This does not mean those numbers of new cases are required; an original scenario may target several specific rows. The actual batch recomputes against the user's saved browser state.
- Keeps the same UI style, 49 simulations and original storage keys. Existing Council links were strengthened for a few directly relevant teaching cases. Clinical SME review, confirmation of applicable cohort requirements and browser/device verification remain outstanding. The app shell offline cache version includes both planner assets.

## Clinical pilot phase 5 — first prioritized case batch

- Added 3 original MEQs: recurrent epigastric discomfort / dyspepsia, pneumonia with pleural infection, and witnessed adult in-hospital cardiac arrest. Each has eight sequential timed stages (27 minutes, 100 practice marks), synthetic investigation reports and independent marking criteria.
- Added 3 original OSCE stations: NSTEMI evaluation, thyrotoxic hypokalemic periodic paralysis, and supervised adult manikin airway/intubation safety. The latter uses an examiner-only interaction, with post-attempt confirmation findings gated until the candidate explicitly requests the simulated attempt. It assesses verbal preparation, interpretation and safety, not real manual skill or independent clinical credentials. 
- Cases are linked to the relevant Council rows and the recalled topic/format where applicable. The original 49 cases and user progress are intact; total is now 31 MEQs and 24 OSCEs. Recall topic-format gaps decrease from 129 to 125, and Council row-format assignments without targeted practice from 1,012 to 995. Targeted means partial study coverage, not mastery or certification. The recommended expansion batch recalculates automatically.
- Clinical references include Thai dyspepsia (2018) and ACS (2563), ACG H. pylori (2024), ATS/IDSA CAP (2019), ATS update (2025), BTS pleural disease (2023), AHA adult ALS and post-arrest care (2025), ACC/AHA ACS (2025), peer-reviewed thyrotoxic periodic paralysis reviews, and DAS adult intubation guidance (2025). Clinical decisions require local protocols and appropriate supervision; original educational marking is not an official examination scheme.
- Test suites: 128 clinical-engine checks and 51 application/integration checks, including stage gating, candidate-only marking, persisted scores, format-aware coverage and offline asset inclusion. Real-browser/device checks and independent clinician validation remain outstanding.

## Clinical pilot phase 6 — realistic staged encounters

- Added original 27-minute, eight-page, 100-practice-mark MEQs: irregular menstruation/PCOS (m32), significant burns with smoke inhalation (m33), and newborn asphyxia/resuscitation (m34). Results arrive on the relevant page only; questions assess sequential decisions rather than copying recalled cases. The burn calculation specifies its starting formula, and the newborn scenario distinguishes ineffective from effective ventilation before escalation.
- Added three 10-minute OSCE stations: HIV testing/result counselling (o25), upper GI bleeding initial emergency evaluation (o26), and adult ALS/PEA with a supervised manikin (o27). HIV testing separates A1 reactivity, the completed A2/A3 diagnostic report, and independent second specimen identity verification per the 2568 Thai laboratory guideline. PEA rhythm, pulse, blood gas and ROSC observations are staged through explicit scripted reassessments. These are not a physiological response engine or actual manual-skill evaluation.
- New strict rubrics require specific requested findings and, where appropriate, prior candidate-obtained observations before scoring interpretation. Patient/examiner statements alone never earn marks. Lexical evidence is provisional and requires candidate/clinician review. The interface and local progress storage are unchanged apart from station-specific instructions.
- Clinical references include international PCOS guidance (2023), ABA burn resuscitation (2024) and referral guidance, CDC CO clinical guidance (2026), AHA/AAP neonatal resuscitation and adult ALS (2025), Thai HIV diagnostic guidance (2568) and ACG UGIB (2021). Local protocols and trained supervision remain necessary. Practice scenarios, findings and mark allocations are original teaching approximations, not official exam questions or scores.
- Bank: **34 MEQs and 27 OSCEs**, 61 total; recall topic-format gaps 121 (previously 125); numbered Council rows with partial targeted practice 107/597 (previously 100/597); Council row-format gaps 979 (previously 995). Written neonatal resuscitation does not close its procedural OSCE gap.
- Verification: 134 clinical-engine checks and 65 integration/upgrade checks, including result gating, no early interpretation marks, bilingual patient responses, stage reset, case timing/weights, and offline assets. No independent clinical-review certification or real-device browser validation has been performed.

## Clinical pilot phase 7 — time-critical emergencies and longitudinal care

- Added three original 27-minute, eight-page, 100-mark MEQs: high-energy pelvic injury with hemorrhagic shock (m35), infected incomplete pregnancy loss/septic abortion (m36), and disabling left MCA ischemic stroke (m37). The scripts distinguish suspected from confirmed conditions; a negative eFAST does not exclude pelvic bleeding, sepsis antibiotics/resuscitation and source control proceed in parallel, and stroke imaging and reperfusion decisions are staged.
- Added three original 10-minute OSCE stations: type 2 diabetes with dyslipidemia and persistent albuminuria (o28), perimenopausal abnormal uterine bleeding with likely submucosal fibroid and iron deficiency (o29), neonatal resuscitation on a supervised manikin (o30). These include adherence/access barriers, patient preferences and consent. No unperformed endometrial biopsy is invented.
- The newborn simulator has separate stage state from adult CPR and airway simulation: initial steps; 30 seconds of ineffective ventilation; 30 seconds of corrected, effective ventilation; 60 seconds of coordinated support; and continued ventilation after HR recovers above 60. It blocks premature transitions, requires stage-specific requested observations, accepts explicit Thai/English transition requests, and resets for each encounter. Findings and recovery are fixed instructor data, not a causal physiology simulator. Conditional epinephrine management is distinguished from the actual recovery where epinephrine is not indicated.
- Strict review now includes explicit prior-finding prerequisites and selected contradictory/negated-action guards for new criteria. Actual candidate words remain auditable; keyword evidence is provisional and marks remain confirmable, not an official examination grade or automatic certification. No change to visual layout or progress storage.
- Clinical references include major trauma bleeding guidance (2023), NICE complex fractures and AUA urotrauma, WHO quality abortion care (2023) and SSC (2026), AHA/ASA early ischemic stroke (2026), Thai diabetes CPG (2566, revised 2567), Thai dyslipidemia CPG (2024), KDIGO CKD (2024), RTCOG AUB guidance, NICE HMB, and AHA/AAP neonatal resuscitation (2025). Respect local protocols, supervised skills training, and medication/resource availability.
- Bank: **37 MEQs and 30 OSCEs**, 67 total. 117 non-uncertain recalled topic-format gaps (previously 121); 123/597 indexed numbered Council competencies have partial targeted practice (previously 107/597); 956 row-format assignments remain without targeted practice (previously 979). Neonatal resuscitation now has partial OSCE-format verbal practice, not actual procedural sign-off.
- Verification: 140 clinical-engine checks and 79 upgrade/integration checks (219 total), including weighted marks, timed reveals, new bilingual dialogue, no early resuscitation transition or unsupported result, candidate-only interpretation scoring, saved simulation stage and offline assets. Independent clinician validation and real-device/browser user testing remain outstanding.

## Clinical pilot phase 8 — final pre-checkpoint batch (2026-12-28)

- Three new original 27-minute, 8-page MEQs (100 practice marks): Graves hyperthyroidism (m38), decompensated HFrEF with AF (m39), and contact lens corneal abrasion evolving into suspected microbial keratitis (m40).
- Three new OSCEs: adhesive small bowel obstruction (o31), severe acute asthma (o32), adult diagnostic LP as a staged verbal supervised-manikin station (o33). The latter uses case-specific safety observations before releasing LP findings; does not infer real technical performance.
- 40 MEQs + 33 OSCEs = 73; 113 confirmed historical topic-format gaps; 132 of 597 numbered Council rows with partial targeted practice; 939 Council row-format gaps. The full UI revision and stable deployment remain deferred.
- Expansion paused for the [quality checkpoint and outstanding release gates](QUALITY-AUDIT.md). Run all three suites including node quality-audit.test.cjs. 311 automated checks pass; independent clinical and real-device validation are outstanding. GINA 2026 acute adult asthma oxygen target and inaccurate page-position domain grouping were clarified during the audit.

## Clinical pilot phase 9 — clinical desk review (2026-12-28)

- Frozen at 40 MEQ + 33 OSCE = 73. See the [case-by-case clinical review ledger](CLINICAL-VALIDATION.md) for clinical corrections, source provenance and remaining uncertainties. Independent clinician sign-off remains outstanding.
- Thai-context and safety corrections, selected stricter evidence-based station scoring, and a complete reference-shelf index. No UX/UI redesign or stable deployment.
- All three suites pass: 146 + 85 + 89 = 320 automated checks. Next gates: clinician review and timed real-device mock sessions, then full UX/UI revision.

## Clinical pilot phase 10 — functional mock and recovery checkpoint (2026-12-28)

- Frozen at 40 MEQ + 33 OSCE = 73. [Functional/mock QA report](FUNCTIONAL-MOCK-QA.md) documents live browser checks, issues corrected, controlled-clock full mock testing and remaining physical-device/clinical validation gates.
- Fixed premature mock debrief exposure, OSCE draft/role reload recovery, stale events, legacy MEQ revision-score integration, older OSCE score overwrite, completed debrief resumption, and validated / explicit restore of local backup. Warn on storage read/write problems instead of silently claiming progress is saved.
- 146 + 85 + 89 + 94 = **414 automated checks**. Live Mac browser verified a real three-minute MEQ page transition, OSCE bilingual interaction and saved evidence review, 390 × 844 responsive checks, corrected mock lock and draft restore, actual JSON export and cached reload with local server stopped. Physical iPhone Safari, real learner trial, optional model and independent clinician sign-off remain pending. No stable deployment or full redesign.

## Phase 10.5 reliability checkpoint

The pilot remains frozen at 40 MEQ and 33 OSCE cases. See [RELIABILITY-QA.md](RELIABILITY-QA.md) for corrective work, test instructions, and unresolved release gates. Stable deployment is not part of this checkpoint.

### Phase 10.5b — marker re-check

Following the independent re-check, concept-local Thai/English polarity and review-state handling were refined. The nine quoted failures are covered by actual tick-state regression tests, with a separate rendered-debrief/reload test. The bank and stable branch remain unchanged; see [the reliability QA report](RELIABILITY-QA.md#phase-105b--external-re-check-of-the-marker-28-december).

## Phase 11 — one look for the whole app

- Four tabs: Today, Cases, Notes, My pack. `app-view.js` draws them, plus settings and guided practice. `meq-view.js` draws the door before each exam unit, the MEQ paper and the MEQ review. `osce-view.js` draws the OSCE room and its review. Marks, timing and storage stay in `app.js`, `sim.js` and `strict-rubric.js`.
- `style.css` holds the shared look, `osce.css` the room and the review page, `desktop.css` the layout for screens 900 px and wider. It loads only there, so it cannot change the phone. All colours are variables at the top of `style.css`; the `.w-` classes give each ward its colour. `sim.css` is gone.
- My pack shows every case as a pill. A case counts as done after a saved review with at least one answer, or when all its guided questions are rated. Pills finished in guided practice wait in `state.toPop` until tapped. `state.lastBackup` is the time of the last export. Older saves and backups without these fields still load.
- XP is still saved, but no longer shown.
- Case lists show the patient's story, not the diagnosis. Notes stay hidden until the case is tried, with a button to show all.
- `osce-phrases.js` holds one Thai question for each key history step, shown only after a station ends. A test checks that the patient engine credits each one for its own step.
- Chakra Petch (titles) and K2D (text) are bundled in `fonts/` (SIL Open Font License, see the `OFL-*.txt` files) and cached for offline use.
- Checked in Chromium at 320, 390, 900 and 1280 px. Physical iPhone Safari remains untested.

## Phase 12 — practice without a clock, and fuller notes

- Today, Cases and the ward pages have a Practice / Timed exam switch. The choice is saved in `state.timed` and starts on Practice. Mock exams are always timed.
- Practising an MEQ uses the real paper with no clock: write, check that page, tick what you had, move on. Ticks carry over to the review (`simSession.checked`). A timed MEQ page that is handed in can skip the rest of its wait.
- Notes: a list with ward, To fix and Starred filters, and one page per case with the key points, the steps missed in the last saved review, every marked step, your own note (`state.myNotes`) and a mode that covers the steps to test yourself. Stars use `state.bookmarks`.
- Older saves and backups without these fields still load.

## Phase 13 — the exam-day room, and results you read yourself

- `exam-day.js`, timed OSCE only: a bell at the start, one short bell at 9 minutes and three long bells at 10, as in the CMA instructions of 25 June 2023. You hand over one numbered sticker per station, and a corridor screen leads to the next one. The bells are made in the browser, with no sound file. The start bell and the corridor are our own touches; the instructions do not say how long the walk is, so no walking time is counted.
- `result-pictures.js`: 15 results in 11 OSCE stations and one MEQ rhythm are shown as pictures. ECGs, monitor strips and the capnograph are drawn from numbers; seven photographs are in `media/`, with sources and licences in `media/CREDITS.md`. In practice the written report can be opened under the picture. In a timed station it appears only in the review.
- Only the display changes. The transcript keeps the written result, so marking is the same. Results as pictures (`state.pictures`) and bells (`state.bells`) can be turned off at the door and in Settings.
- Choosing a picture for a station is a content decision. A clinician should confirm the pictures and drawn traces before wider use.

## Phase 14 — production-style UX pass

- `navigation.js`: the phone's Back button and gesture move between screens instead of closing the app, a reload returns to the same screen, and a second quick tap (under 450 ms) cannot press the button that replaces the first one.
- A door that was only opened, or a practice case with nothing in it, is dropped on Leave and replaced without a question.
- `notify()` uses one live region, so messages cannot get stuck and screen readers can announce them.
- A loading screen is drawn before the case files arrive. App icons are in `icons/`.
- Checked: 30 screens at 320, 360, 390, 683, 820, 844, 1366 and 1920 px in Chromium, and at phone and laptop size in WebKitGTK. A physical iPhone and a screen reader remain untested.

## Clinical realism pilot — 29 December 2026

The pilot was four original staged MEQ papers and four revised OSCE stations, now part of the normal wards under Cases. It was intentionally a small, source-informed benchmark rather than a new general content-expansion batch.

- MEQ m41 (acute chest pain at a district hospital), m42 (paediatric dark urine/oedema with acute reassessment), m43 (head injury with deterioration/transfer), m44 (lower abdominal pain and surgical decisions). Five or six timed pages, 22–23 minutes and exactly 100 weighted practice marks each. Specific tasks include initial actions, structured interpretation of numeric results, prescription/order writing, communication, referral/handover, re-evaluation and discharge planning. The m41 ECG is a synthetic trace with a text fallback; all clinical data are fictional.
- The upgraded MEQs have separate IDs so older papers m21, m13, m19 and m25 and their saved review keys remain available. The regular bank now holds 44 MEQs and 33 OSCEs. The new papers are linked to existing relevant competency/topic references and modestly favoured for an unseen practice session; no recall frequencies change.
- OSCE o01 (chest pain), o02 (tremor), o12 (paediatric pallor), o14 (breaking bad news): fewer unsolicited clues, narrower high-precision bilingual intent anchors, explicit compound requests, independent CBC/film/reticulocyte/ferritin findings, and a staged communication response with teach-back limited to disclosed information. Existing rubric IDs and stored attempts are retained. No blanket reduction in evidence thresholds; unknown findings remain unavailable; critical items still require review.
- Current clinical references appear in each debrief. Simulations are original educational cases, not official exam questions or scores. Private study PDFs informed exam structure and are not distributed. Real-device use and independent clinician validation are still required.

Run the existing four suites plus `node realism-pilot.test.cjs` for focused acceptance checks.

## Pre-production OSCE expansion — 29 December 2026

Eight independently authored 10-minute stations (o34–o41) address uncovered topics in the normalized historical recall index: HSIL counselling, early pregnancy loss counselling, expressed-milk storage and return to work, emergency contraception, tension-type headache, acute rhinosinusitis, adhesive capsulitis examination, and insomnia/anxiety assessment. They supplement rather than replace existing stations. Historical recalls are incomplete and not exam forecasts; these scripts are not reproduced past papers. All clinical findings and patient identities are fictional.

The bank now offers **41 OSCE stations + 40 active MEQ papers** (81 active; 40 archived MEQ papers remain reviewable). Eight previously untargeted OSCE recall topics are now targeted. Numbered Council links are partial practice associations; breastfeeding and contraception also have supplementary study-aid mappings, not verified numbered competencies. New station responses, Thai question examples, strict evidence-based checklists, model plans, source links and offline cache are integrated. Critical marks remain subject to learner verification and physical technique is not assessed by a text simulator. Clinical review by an independent examiner and deployed-device verification remain recommended.

Stations o34–o41 also recognise everyday wording such as "เป็นมานานเท่าไหร่แล้ว" (the `everyday` table in `batch5-osce.js`). It only points to answers already in the script; details without an authored answer stay unknown and earn no mark.

Run `node station-expansion.test.cjs` alongside the seven existing suites. No existing MEQ paper or prior OSCE rubric has been changed by this expansion; existing local histories and settings use the same storage keys.

### Study notes: shorter and easier to use

- `osce-quick.js` holds the Quick review for each station, taken from `osce-depth-content.js`. `osce-mark-tips.js` gives the credit rule for steps that `osce-depth-marks.js` does not cover. `osce-phrases.js` now has a Thai question for every history mark; tests check that the patient understands each one. None of these change a score.
- In a review the credit rule is behind "What earns this mark". Notes shows your own notes first, then the study library, with one search for both. `note-words.js` holds the Thai search words. "Test yourself" hides the study note and the Remember box.
