# Phase 10.5 — reliability and safety checkpoint
28 December 2026 · pilot only. Content freeze: 40 MEQ cases and 33 OSCE stations.

This checkpoint responds to the external QA/architecture/UX review. It improves the current browser-based pilot rather than expanding the bank, redesigning the application, or promoting it to the stable branch.

## Corrective work
- **Marking:** repaired 11 authored abbreviation criteria containing malformed word boundaries; verified the full regex corpus has no literal backspace. Candidate evidence now distinguishes recognized, contradicted, and uncertain/conflicting evidence. Clinical negation, rejected requests, candidate role, staged results and conflicting statements are considered. Safety-critical criteria are never automatically checked for new attempts, even when evidence is recognized. Manual confirmation remains necessary; no official marking threshold is inferred. Existing scoring records and selections are retained, with an earlier-policy re-review notice.
- **Patient simulation:** targeted last menstrual period, anticoagulant, current pain, absent alcohol/fever and broad physical-examination requests. Return relevant authored information or clarify/abstain rather than substitute an unrelated fact. Existing scenario-specific stage locks remain intact.
- **Progress:** stale-tab write detection compares last observed raw storage against current raw storage before writing; local storage failures produce a visible warning. Import validates a versioned backup, seeks replacement confirmation, preserves the previous local bytes, and refuses import if the old backup cannot be preserved or progress has changed elsewhere. Earlier unversioned backups remain readable. Previous local backup can be exported.
- **Study workflow:** a paused guided draft is resumable from Today; replacing it requires confirmation. Blank timed exams retain their history but earn no XP, daily activity or revision entries. Partial MEQ credit counts nonblank submitted questions; an OSCE must have a submitted candidate turn. These are engagement metrics, not clinical mastery. Saving a review updates eligible submitted items only; modifying a saved review invalidates that record's derived current revision score until re-saved. Background timeout does not redraw the guided session. Full eight-case MEQ mock suggests a break after case four (practice schedule; current exam rules not asserted).
- **Privacy and accessibility:** removed two externally shareable private source links from the public reference shelf; general attribution remains. Removed the whole-app live announcement and gave targeted storage/time warnings a status role. Offline cache version bumped to v11.

## Testing
Run these four commands from the repository root:
```sh
node clinical-engine.test.cjs
node upgrade.test.cjs
node quality-audit.test.cjs
node functional-mock.test.cjs
```
New checks cover the 11 abbreviated criteria, empirical Thai/English negation cases, conflicting transcript evidence, manual safety gating, scoped LMP/anticoagulant/history queries, stale writes, guided draft protection, blank and partial submissions, background expiration, review invalidation, and import recovery or refusal when recovery storage fails. Other checks cover each of the 73 existing cases, staged results and mock workflows with controlled clocks. Tests are automated JS replays, not clinician validation.

## Limitations and release gates
- Rule-based bilingual recognition is not equivalent to clinical reasoning; ambiguous phrasing, complex negation, conditional statements and incomplete plans may still need correction. All scores are educational/self-reviewed. Independent Thai clinician validation and wider adversarial transcript review remain prerequisites for a stable promotion. Existing reviewed historical scores have not been retroactively regraded.
- Browser storage is local and origin-specific. The comparison protects sequential stale writes, not perfectly simultaneous atomic cross-tab transactions. Export before switching devices, or after a stale-tab warning. Import recovery stores only the most recent prior raw local backup; it is not a complete backup history. Browser storage clearing can erase it.
- Removed links can remain in public Git history and prior deployments; underlying sharing settings and history were not altered. Restrict private source permissions at the source, if appropriate.
- Full design system, mobile screen-reader/focus testing, physical iPhone PWA/IME and true multi-tab browser verification remain later work. Cache update needs a browser reload after the new service worker activates. No new clinical content, external service, official exam claim or stable deployment has been introduced.

## Phase 10.5b — external re-check of the marker (28 December)
The follow-up reviewer confirmed four of the five original P1 fixes, but identified both false-negative and false-positive OSCE ticks in commit `56aa132`. We reproduced each of the nine quoted marking examples directly against that revision:
- Four valid criteria were contradicted and unticked: BPPV without central signs; CTS without thenar wasting; need to rule out aortic dissection; request troponin without delaying PCI.
- Five incorrect criteria were recognized and ticked: ไม่น่าใช่ CTS; ไม่เหมือน IDA; UTI is excluded; BPPV ruled out; ให้กินนมเพิ่ม ลดเนื้อสัตว์.
All nine now have the expected evidence and tick state. The review reports further unquoted examples (10/11 valid phrases rejected, 6/20 incorrect phrases credited); the full corpus was not supplied and these aggregate results have not been independently replicated.

Marking policy v4 uses exact concept spans and local polarity rather than blanket negation across the entire statement. Clear unrelated negative findings no longer suppress a recognized diagnosis or investigation. A prospective rule-out is acceptable for a differential criterion, not confirmation of a final diagnosis. Explicitly rejected diagnoses and unsafe reversal of the diet criterion are not prechecked; uncertain scope, incomplete intent, and conflicting evidence require review. Safety-critical items and ambiguous matches still require confirmation. Earlier checked selections and reviewed grades remain preserved and display a policy notice.

Focused patient routes now return the authored thunderclap/worst headache answer, contraceptive history, or honest unavailable cervical screening history. English "physical exam" asks for the examination/system instead of providing an unrelated result. No new case facts, clinical protocols, or cases were authored.

Verification: 146 clinical-engine checks, 85 upgrade checks, 130 quality checks and 102 functional/mock checks (463 total). In addition to all nine named examples, 34 paired/scoped answer probes verify both status and actual stored checkbox values; the functional suite drives 11 scripted OSCE encounters through submission/debrief and checks the rendered checkbox attributes before and after reload. The headless Chrome fixture could not return a result in this environment, so this is not a new real-browser or physical-device validation. Clinical accuracy still requires independent human review. No UX overhaul, content expansion, or stable branch promotion.
