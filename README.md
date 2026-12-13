# Aqion WebRebuild AI

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

Open Source local-first studio that turns what you know about a service business into a reviewable client profile and a preview website.

## Overview

Service businesses often have a name, a city, a phone number, an old website, and a folder of photos, and no single place that holds the facts a new site should use. Aqion WebRebuild AI keeps that work on your machine. You enter the business, optionally research its official website, review a client digital twin (every kept fact has a source and a confidence value), pick a design direction, and preview a one-page site. Projects that are not the built-in sample are written under `data/clients/`.

The studio does not invent missing services, testimonials, or map and social profiles. If a source is absent or an adapter is down, the field stays empty or queued.

## Features

- Dashboard with a labelled sample workspace, Northline Technical Services, which the app describes as demonstration content and not a real company.
- Seven-step flow: business facts, digital presence URLs, media, research, profile review, design direction, and generate.
- Client digital twin seeded from what you type, including industry, location, phone, WhatsApp, and email when you provide them.
- Website research when a URL is present: a local Firecrawl endpoint first, then direct HTML extraction of title, description, headings, email addresses, phone numbers, and image URLs.
- Industry guess from page text only when the project industry is `other_services`. Service names are taken from headings that match a fixed keyword list, and only those headings.
- Profile view with completeness, per-area confidence, and a missing-information list.
- Design direction stored on the project: client, Aqion, hybrid, or custom, plus primary colour, accent colour, and hero strategy. The preview uses the selected colours.
- Device preview (desktop, tablet, phone) rendered from the current project.
- Browser-side media attach. Chosen files are kept on the project as data URLs. Saving a project also creates the local folder layout under `data/clients/<id>/`.
- ZIP export of a single `index.html`, the digital twin and design JSON, `robots.txt`, a sitemap that points at `https://example.com/`, and a short review note.

The sidebar entries Asset library, Design systems, and Quality reports are labelled Soon and do not open a screen. Google Business and official social URLs are stored as queued sources. Nothing in this repository fetches them. `ScrapeGraphAdapter` can call a local extract endpoint, and the research run only checks whether that service answers `/health`. The quality figure shown after generate (92, then 93 if you use Alternative) is a stored number, not the result of an audit. Export is one HTML page, not the five-page map drawn in the last wizard step.

## Tech stack

- React 19 and TypeScript, built with Vite 7 (`apps/studio`)
- Express 5 research and export service (`apps/research`)
- Vitest for the industry and digital-twin tests
- Optional local [Firecrawl](https://github.com/firecrawl/firecrawl) and [ScrapeGraphAI](https://github.com/ScrapeGraphAI/Scrapegraph-ai). Neither is installed by this repository.

## Architecture

```mermaid
flowchart LR
  studio["Studio UI<br/>apps/studio<br/>127.0.0.1:5011"] -->|"proxies /api"| api["Research service<br/>apps/research<br/>127.0.0.1:4174"]
  api --> orch["ClientResearchOrchestrator"]
  orch --> firecrawl["FirecrawlAdapter<br/>FIRECRAWL_URL"]
  orch --> direct["DirectHtmlAdapter"]
  orch --> scrape["ScrapeGraphAdapter<br/>health check only"]
  api --> disk["data/clients/&lt;id&gt;/"]
  studio --> preview["HTML preview"]
  api --> zip["ZIP export"]
```

`packages/client-schema` holds a JSON Schema for the digital twin. `packages/industry-engine/section-plans.json` lists section orders for five industries. The studio itself uses the nine-industry map in `apps/studio/src/lib/project.ts`.

`AQION_DESIGN_SYSTEM.md` and `.21st/` describe the studio UI that `apps/studio/src/styles.css` implements: bone paper, ink, green, lime, DM Serif Display, and Manrope. `design-system/aqionwebrebuildai/MASTER.md` is a separate generated note and is not what the stylesheet uses.

## Prerequisites

- Node.js 20.19+ or 22+ (verified here with Node.js 22)
- npm (comes with Node.js)
- Free local ports `5011` (studio) and `4174` (research service)

No database is required. Firecrawl and ScrapeGraphAI are optional.

## Local install and setup

```bash
git clone https://github.com/Jaferdecodesai/AqionWebRebuildAI.git
cd AqionWebRebuildAI
npm install
cp .env.example .env
npm run dev
```

Open `http://127.0.0.1:5011`. Vite binds to that port and proxies `/api` to `http://127.0.0.1:4174`.

`.env.example` documents every variable the research service reads:

| Variable | Role |
| --- | --- |
| `FIRECRAWL_URL` | Base URL of a self-hosted Firecrawl. Default when unset: `http://127.0.0.1:3002`. |
| `SCRAPEGRAPH_URL` | Base URL of a self-hosted ScrapeGraphAI. Empty means the health check is skipped. |

A value already exported in the shell is kept. The file is not required. If Firecrawl is down, research uses direct HTML and says so in the research log.

## Usage

Start the studio and research service:

```bash
npm run dev
```

Other commands:

```bash
npm test          # Vitest
npm run build     # production build of the studio to dist/studio
npm run preview   # serve that build
npm run check     # TypeScript, tests, and the production build
```

With `npm run dev` running, the research service answers on port `4174`:

```bash
curl -s http://127.0.0.1:4174/api/health
```

Research reads the JSON body. It does not need a saved project. Use a site you are allowed to fetch:

```bash
curl -s -X POST http://127.0.0.1:4174/api/research/local-check \
  -H 'content-type: application/json' \
  -d '{"input":{"name":"Example Co","industry":"other_services","country":"United Arab Emirates","city":"Dubai","website":"https://example.com"}}'
```

In the studio, Create website walks the seven steps. Research client on step 4 calls `POST /api/research/:id`. Generate website marks the project generated and opens the preview. Export downloads `GET /api/export/:id` for a saved, non-demo project. The sample workspace is not written to disk; the export action on that card tells you to save a real project first.

Saved projects land in `data/clients/<id>/` as `project.json`, `client-digital-twin.json`, `brand-profile.json`, `design-decision.json`, and empty source folders (`raw/`, `uploads/`, `assets/`, `extracted/`).

Direct HTML extraction refuses `localhost`, `127.0.0.1`, `0.0.0.0`, and `::1`.

## Project structure

```
apps/studio/                  React studio (UI, preview, sample data, tests)
apps/research/server.mjs      Express API: projects, research, ZIP export
packages/research/            Firecrawl, direct HTML, and ScrapeGraph adapters
packages/client-schema/       Digital twin JSON Schema
packages/industry-engine/     Section-plan JSON for five industries
data/clients/                 Local projects (gitignored except .gitkeep)
generated/clients/            Reserved output directory (gitignored except .gitkeep)
design-system/                Generated design-system note
.21st/                        Studio design context
AQION_DESIGN_SYSTEM.md        Studio UI principles
```

## Roadmap

These are already marked or left unfinished in the code:

- Asset library, design systems, and quality reports (sidebar labels say Soon).
- Adapters for Google Business and official social profiles (sources stay queued).
- Calling ScrapeGraphAI extraction from the research run (the adapter method exists; the orchestrator does not use it).
- A computed quality check. The preview inspector lists checks, and the score stored on generate is a constant.
- A multi-page export. The wizard draws Home, Services, About, Projects, and Contact; the ZIP contains one `index.html`.

## Responsible use

Only research or rebuild a website you own or have permission to use. The direct HTML adapter and the Firecrawl adapter fetch the URL you supply. Do not point them at a site you are not allowed to copy. Review every fact, contact method, image, and placeholder before you publish an export. The sample project is not a client.

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md). Please read [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md) before you participate. Report security issues privately as described in [SECURITY.md](SECURITY.md).

## License

Aqion WebRebuild AI is released under the [MIT License](LICENSE). It is maintained by AqionLabs (https://aqionlabs.ai).

Bundled third-party assets keep their own licenses (for example CC BY music credits, fonts). This repository does not ship audio. The studio loads DM Serif Display, Manrope, and Roboto Mono from Google Fonts, and those font licenses stay with their authors.

Built by Mohammed Jafer at AqionLabs (https://aqionlabs.ai).
