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
