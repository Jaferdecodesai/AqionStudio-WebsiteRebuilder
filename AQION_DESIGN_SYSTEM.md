# Aqion design system

This document records the reusable frontend principles extracted from `AqionlabsAiRoboLite`. It describes the quality bar for Aqion WebRebuild AI; it is not a mandate to make client websites look like AqionLabs.

## Typography

- Product UI body: Manrope/Inter-class grotesk, 400–800.
- Editorial display: DM Serif Display/Fraunces-class serif, 400, with italic phrases for contrast.
- System labels: Roboto Mono/JetBrains Mono, 9–11px, uppercase, 0.10–0.14em tracking.
- Display headings use tight tracking (-0.03em to -0.055em) and 0.92–1.05 line height. Body copy uses 1.55–1.7 line height and intentionally short measures.

## Layout

- 12-column editorial grids at desktop, collapsed to one purposeful column on phones.
- Maximum content width around 1280px; product workspaces may expand to the viewport.
- Section rhythm is generous (80–128px), with compact internal card spacing (16–28px).
- Mobile is recomposed, not scaled: stacked cards, 16px inputs, 44–52px touch actions, shorter supporting copy, and no horizontal overflow.

## Components

- Navigation: precise hairline shell, compact labels, clear active state, full-screen/drawer treatment on mobile.
- Heroes: editorial type paired with a single dominant visual field; decorative media never blocks primary copy.
- Cards: paper surfaces, 1px borders, 18–32px radius, subtle long shadows, restrained hover treatment.
- Forms: explicit labels, visible focus, quiet helper text, and inline recovery states.
- CTAs: high-contrast pill controls with clear verb-first copy.
- Studio/editor: large preview canvas, device controls, section tree, contextual inspector and reversible drawer edits.

## Visual system

- Foundation: bone `#F4F0E8`, paper `#FFFDF8`, ink `#1B1D19`, muted `#6E7069`, hairline `#DCD7CC`.
- Studio accent: research green `#1D3B2A` with signal lime `#D9FF57`. Generated sites replace these with the reviewed client palette.
- Use hairline grids or dot fields as quiet technical texture. Use glass only in fixed toolbars where depth is functional.
- Icons come from one consistent Lucide set. No emoji UI icons.

## Motion

- 150–300ms color, opacity and position transitions; no hover-induced layout shifts.
- Loading uses rotation/pulse only when it communicates real work.
- Respect `prefers-reduced-motion` globally.
- Three.js, React Three Fiber and Spline are optional generated-site tools, not baseline dependencies. They are excluded from the studio MVP because they do not improve the core research workflow.

## Composition rule

`AQION DESIGN QUALITY + CLIENT IDENTITY + VERIFIED CONTENT + AUTHENTIC IMAGERY + INDUSTRY UX = CLIENT WEBSITE`

Aqion craft governs hierarchy, spacing, responsiveness and interaction quality. The client digital twin governs copy, brand, imagery, services and proof.
