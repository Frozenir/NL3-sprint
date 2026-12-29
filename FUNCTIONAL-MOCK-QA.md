# Phase 10 — functional testing and mock checkpoint (2026-12-28)

**Status: functional automation and live Mac browser checkpoint completed.** Content stays frozen at 40 MEQs / 33 OSCEs (73 total). No new clinical questions or cases, no full UI revision, no stable/main deployment. Clinical sign-off remains a distinct requirement; see [Phase 9 review ledger](CLINICAL-VALIDATION.md).

## Test environments and limitations

- Mac local HTTP server in a separate temporary test origin; ChatGPT in-app browser (desktop and 390 × 844 CSS-pixel phone viewport). Two isolated test origins were used for the pre-fix and post-fix builds. No learner's existing progress, private clinical source or real patient data was used.
- Actual wall-clock observation of the first three-minute MEQ page; early submission did not advance it, reload recovered text and deadline, and the second page appeared when the timer expired. Full 27-minute MEQ and full multi-case/station circuits exercised with a controlled clock in the app's actual JavaScript handlers rather than waiting 176–216 or 100 minutes in real time.
- VM regression harness uses actual source scripts in index order and in-memory browser storage/DOM stubs. These are deterministic functional integration checks, not physical-device tests or official clinical examination scores.
- Optional downloadable semantic model was not enabled; scripted recognition tested only. No actual iPhone, Mobile Safari keyboard/dictation, native read-aloud sound, OS-level suspend, or cross-browser file-picker behavior verified.
- Live cached reload performed with the test origin server stopped, not with all networking disabled. Optional external source links and downloadable semantic models are not included in offline coverage.

## Live browser checks

| Workflow | Observed result |
|---|---|
| OSCE selection, candidate instructions | Blind station number and specialty; instructions and timer visible without model diagnosis. |
| Thai history | Chest pain radiation question retrieved the appropriate scoped Thai patient response. |
| English negated investigation | “do not order ECG” returned no test result. |
| English and Thai test requests | ECG and serial troponin displayed only after respective explicit requests. |
| Reload mid-station | Active timer continued rather than resetting; previous history/exam transcript was retained. |
| OSCE report and review | Candidate assessment recorded; provisional marks and evidence displayed only after ending. A genuine uncertain Thai radiation match could be manually credited; score changed from 9/46 to 10/46 and reviewed state saved. |
| MEQ draft and lock | Multiline answer retained across reload; submitting early disabled the answer box and did not reveal the subsequent page. |
| Real-time page transition | First three-minute page counted down to zero and automatically opened page 2; persisted first-page response was no longer editable in the exam. |
| Phone-size viewport | MEQ and OSCE screens at 390 × 844 had no horizontal document overflow. OSCE composer below the first screen required vertical scrolling; prioritize compact, keyboard-aware layout in Phase 11. |
| Corrected OSCE draft | Thai/English mixed unsent investigation draft and active Investigate mode survived reload and could be sent to retrieve ECG. |
| Three-station live mini mock | Completed first station early, exited to lobby; its diagnosis and review button withheld while an older attempt remained reviewable. Resumed stations 2 and 3; all 3 feedback records unlocked together after final station. |
| Export | Actual JSON download containing 4 synthetic station attempts, 80 test XP, one reviewed revision result. In local Downloads only, not committed. |
| Offline reload | After stopping HTTP server, app reopened from cached shell and displayed 80 XP, then exam history with the 4 synthetic attempts. No warning/error logged in examined app workflow. |
| Import | Valid, invalid and cancelled file input events exercised in controlled-clock harness. Native file picker round-trip on real browsers still pending. |

## Issues corrected

1. **Blind mock feedback leak**: returning to lobby could expose the completed unit's diagnosis and review action before all stations/cases were finished. Filtered locked mock records from the visible exam history and guarded review/render/score handlers. An older unrelated attempt is still reviewable. All current mock feedback becomes available once the mock ends or the unfinished session is explicitly discarded. This is educational concealment, not locked-down exam proctoring: users can still intentionally look up topics elsewhere.
2. **OSCE composer recovery**: store unsent draft and active role in the local session; restore these after reload/import, default to examiner mode for a legacy manikin session. Do not send an IME composition Enter. The submitted transcript/state was already saved.
3. **Expired/superseded events**: overdue MEQ submit advances timer before sealing; a delayed semantic response from a previous unit cannot alter the next station. Actual optional semantic model performance remains untested.
4. **Revision state**: legacy five-page MEQs now save practice results to the three matching guided questions (not the two introductory assessment pages); old OSCE review cannot overwrite a newer attempt's result. Existing past results are not recomputed automatically.
5. **Review resumption**: completed unreviewed exam can reopen its combined debrief from home or exam lobby after restart.
6. **Backup and local storage**: validate backup structure, case IDs, timing, scores, sessions and related fields before import; reject incompatible malformed data without changing existing state; require confirmation for replacement. If saved browser data cannot be read, leave original bytes alone instead of silently overwriting, and warn visibly. If storage is full or disabled, warn that changes remain in memory; export before closing. Browser storage remains per-origin/device, not synced. Unrecognized future/legacy backup schemas may need migration rather than direct import; no forced erase.
7. **Offline version**: cache version v10; old controlled clients retain version coherence until updated. Cache contents still limited to application assets.

## Reproducible regression results

Run from app directory:

- `node clinical-engine.test.cjs` — **146** passes.
- `node upgrade.test.cjs` — **85** passes.
- `node quality-audit.test.cjs` — **89** passes.
- `node functional-mock.test.cjs` — **94** passes: 73 independent case/station completion and fresh-context reload checks, plus 21 multi-mock, timer, draft, stale-event, backup, scoring and recovery checks.

Total: **414 passing automated checks**. The full 8-case MEQ and 10-station OSCE circuit both finish and unlock all reviews; the harness advances the actual app clock deadlines, tests feedback before/after, revises scores and opens a fresh storage-backed context. Checks are overlapping software behavior tests, not clinically verified claims. Real-browser checks supplement them.

## Remaining gates / Phase 11 design inputs

- Physical iPhone Safari and Mac Safari session: responsive layout and focus, actual software keyboard/dictation, scrolling at timer transitions, reload/backgrounding, confirmed offline install/reload, download/import round trip and storage limits. Phone viewport is not an actual device test.
- Human learner timing and independent clinician review: trial an entire MEQ and several 10-minute OSCEs in Thai and English, verify clinical acceptability of alternative answers, false positives/negatives, marking reliability and realistic instructions. Desk-review evidence is not clinical certification.
- UI priorities observed: reduce mobile station header/transcript height so composer and timer stay accessible; make draft/saved/offline status discoverable; clearer distinctions between practice and timed exam, in-progress and completed mock; improve evidence review and mobile progress access. Do not add new cases while these changes and independent validation are pending.
- Optional multilingual semantic model, downloaded external assets, speech synthesis/dictation, older/imported browser backup compatibility and multi-tab concurrency need additional device tests. LocalStorage does not automatically merge progress across tabs or devices.
- No stable release without relevant validation; repeat smoke and regression checks after full UX/UI revision.
