# Contributing to AqionWebStudio

Thanks for helping improve AqionWebStudio. This project is a local studio for researching a service business and previewing a site from a client digital twin. Please read [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md) before you take part.

Built by Mohammed Jafer at AqionLabs (https://aqionlabs.ai).

## Report a bug

Open a [bug report](https://github.com/Jaferdecodesai/AqionStudio-WebsiteRebuilder/issues/new?template=bug_report.md). Include:

- What you expected and what happened
- The Node.js version (`node -v`) and your operating system
- The command you ran (`npm run dev`, `npm test`, `npm run build`, or an API call)
- Steps to reproduce, and the smallest project input that shows it

Do not paste secrets, client uploads, or research output from a real customer. If the problem is a security vulnerability, follow [SECURITY.md](SECURITY.md) instead of opening a public issue.

## Suggest a feature

Open a [feature request](https://github.com/Jaferdecodesai/AqionStudio-WebsiteRebuilder/issues/new?template=feature_request.md). Describe the job the studio should do, and how you would know it works. The sidebar items marked Soon, queued map and social sources, and the unused ScrapeGraph extract call are known gaps. A feature request is still welcome if you want to take one of them on.

## Set up a development environment

Requirements: Node.js 20.19+ or 22+, and npm.

```bash
git clone https://github.com/Jaferdecodesai/AqionStudio-WebsiteRebuilder.git
cd AqionStudio-WebsiteRebuilder
npm install
cp .env.example .env
npm run dev
```

The studio listens on `http://127.0.0.1:5011`. The research service listens on `http://127.0.0.1:4174`. Optional adapter URLs are `FIRECRAWL_URL` and `SCRAPEGRAPH_URL`, documented in `.env.example`. You can leave `.env` as copied. Research falls back to direct HTML when Firecrawl is not running.

Only fetch websites you own or have permission to research.

## Tests and checks

This repository has no ESLint (or other linter) script.

```bash
npm test          # Vitest. Current tests cover industry classification and the digital-twin seed.
npm run build     # Vite production build of the studio into dist/studio
npm run check     # tsc --noEmit for apps/studio, then tests, then the production build
```

Run `npm run check` before you open a pull request. `dist/` is gitignored. Do not commit `node_modules/`, `.env`, or anything under `data/clients/` or `generated/clients/` except the existing `.gitkeep` files.

## Branch and pull request flow

1. Branch from `main`. Use a short, lowercase name that says what the branch changes, for example `research-health-timeout`.
2. Keep the change focused. One pull request should do one thing.
3. Open the pull request against `main` and fill in the pull request template.
4. Describe what changed, how you tested it, and any behaviour you left unfinished.

Maintainers review the pull request. They may ask for a smaller diff or a test when the change affects research, export, or the digital twin.

## Commit style

Write the subject in the imperative mood, as an instruction to the codebase:

```
Add a timeout log when direct HTML extraction fails
```

Keep the subject under about 72 characters. Use the body when the subject does not say why the change exists. You do not need a conventional-commit prefix. The existing history uses a plain subject line.
