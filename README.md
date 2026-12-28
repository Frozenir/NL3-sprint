# NL3 Sprint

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
- Learn → Exam intelligence: 426 normalized recall slots (196 MEQ, 230 OSCE), from a previously reconciled 2019–2026 study archive. Filter by format/year/topic/family, inspect uncertain records, and view format-specific recurrence heatmaps. Counts are evidence of documented recalls, not probabilities or official questions.
- A separate condensed 537-entry MCT 2567 competency reference includes approximate family mappings, source-page links, and local self-review checkboxes. Confirm which competency standard applies to your cohort.
- Family-level practice-gap views and a modest recall-based tie-breaker in case recommendations. Reviewed weaknesses and recent attempts remain the primary learning signal. No personal performance data or source document contents are included in the published dataset.
- Retains the existing visual design, storage key and original case IDs. A full UX/UI revision, clinician-led content validation, and real browser/offline/mobility testing remain later work.
