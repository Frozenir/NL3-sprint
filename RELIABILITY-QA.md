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
