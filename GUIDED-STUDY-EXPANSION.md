# NL3 exam-focused study expansion — batch 1 (30 December 2026)
Separate development copy based on the non-AI marking-review build. No release or production deployment. All case scenarios and results are original fictional educational material; topic selection uses the normalized recall gaps, not reconstructed past exam questions.

## Scope
- Ten new structured guided OSCE cases: COPD exacerbation, croup, dengue, unstable complete AV block, appendicitis, HFMD, pancreatitis, influenza, perforated peptic ulcer and pyelonephritis.
- 50 staged questions, each with four independent explicit 1-mark practice criteria, clinical rationale and a common mistake; 200 author-defined practice marks. These are *not* added to the 41 timed actor-based OSCE stations or their score engine.
- 30 independent rapid recalls (three per new topic); short prompts, explanations, self-confidence via self-marking. Each new topic has a concise clinical summary, full staged walkthrough, patient counselling in Thai, and links to relevant clinical sources.
- Existing 40 current MEQ papers / 253 questions are accessible as independent guided question drills. The original page prompt, previous/current case findings, model answers, criterion weights, subdivided mark guidance and safety rules are reused. Later page information and answers remain hidden until requested appropriately. No new MEQ paper is counted in this batch.
- Today and Notes → Guided study. Learn, guided practice, rapid recall, MEQ questions. Optional hints, write or answer aloud, then reveal and manually check criterion credit. Review missed points after the queue. Drafts and reviews are stored in the separate validated `state.guidedStudy` field in ordinary browser backups. There is no AI, automated assessment, new exam score, or change to existing review histories, current timed content or scoring.
- The new study pages are locked while a timed simulation is active. Past exam data, original content and user-progress APIs remain untouched. No claims about official examiner keys or prediction of exam outcomes.

## Sources and clinical review
Authoring used the linked guideline sources per case. Targeted checks included GOLD 2027 exacerbation classification/management, RCH severe croup, Thai DMS dengue CPG 2566 and CDC dengue care, AHA 2025 bradycardia, WSES 2025 appendicitis, Thai DDC 2569 HFMD school guidance, ACG 2024 pancreatitis, CDC influenza priority-case antiviral treatment, WSES perforated ulcer and NICE NG111 pyelonephritis. Thai/hospital drug policies, exact dosing protocols and clinical decisions require local confirmation. Clinical expert review remains outstanding. New practice values and answers are fictional and not official NL3 material.

## Launch
Double-click `Start NL3 Study.command` to serve this static copy at http://127.0.0.1:18777/. The original local AI pilot uses port 18776 and is not changed. No Ollama is required. The browser origin has separate local storage; use Save a copy / Restore a copy to move progress intentionally (do not overwrite an active attempt). The original production Pages site is unchanged.

## Validation
- All 14 JavaScript test suites passed, including 21 new guided-study acceptance checks. Existing timed bank counts, prior marks, case IDs, scoring and backup import tests passed.
- Real browser smoke on isolated localhost origin: Today entry, desktop study library, croup answer entry/reveal/self-marking, next-stage progression, 390×844 responsive check, saved review after reload, all 40 MEQ case listings and the chest-pain ECG interpretation question with the written interpretation hidden. Desktop and mobile simulated viewport checked; physical iPhone testing remains outstanding.

## Next batch
After validation and user feedback, add further prioritized OSCE topics and full progressive MEQ papers, then expand independent recalls, calculations, results interpretation and procedures. The initial 10 topics and 30 recalls are a first increment, not the previously proposed full target of 20/15/150–200/30/15.
