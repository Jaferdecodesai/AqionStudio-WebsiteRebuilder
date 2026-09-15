# AqionWebStudio

A local-first, evidence-gated website research and generation studio for service businesses.

## Run locally

```bash
npm install
npm run dev
```

Open `http://127.0.0.1:5011`. The Vite studio uses port `5011` permanently and proxies `/api` to the local research service on port `4174`.

## Local extraction

The research orchestrator checks a self-hosted Firecrawl endpoint first, then falls back to conservative direct HTML extraction. Configure endpoints without changing application code:

```bash
FIRECRAWL_URL=http://127.0.0.1:3002 npm run dev
SCRAPEGRAPH_URL=http://127.0.0.1:8000 npm run dev
```

If ScrapeGraphAI is unavailable, the product reports that state and leaves semantic fields unresolved. Google Business and social sources remain queued until a suitable local adapter is configured; the MVP never fabricates their output.

## Storage

Projects are saved under `data/clients/<project-id>/`, including the canonical digital twin, brand profile, design decision, raw-source folders, uploads, classified assets and extracted output. Export produces a lightweight static-site ZIP with separated client data and a deployment review note.

## Architecture

- `apps/studio`: responsive React/Vite studio
- `apps/research`: filesystem API and export service
- `packages/research`: adapter-based research orchestration
- `packages/client-schema`: digital twin contract
- `packages/industry-engine`: service-business section planning
- `data/clients`: local client source of truth
- `generated/clients`: generated-site output boundary

See `AQION_DESIGN_SYSTEM.md` for the extracted design DNA and `.21st/` for the studio-specific design context.
