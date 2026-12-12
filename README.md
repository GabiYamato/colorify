# Colorify — YouTube Music Album Color Collage Studio

Turn your YouTube Music playlists, individual songs, or liked tracks into color-sorted square or rectangular album cover collages — styled with a **Windows Aero (Vista / Windows 7)** glass desktop interface and built with **Next.js App Router** (Vercel-ready, no separate backend) following **Onion Architecture**.

## Features
- **YouTube Music Importer**:
  - Single or multiple **Playlist / Album URLs** merged together (`music.youtube.com/playlist?list=...`).
  - Individual **Song URLs** and live **YouTube Music Song Search**.
  - **Liked Songs** via Google Takeout CSV (`liked-music.csv`), track list paste, or Unlisted Playlist import.
- **Perceptual OKLab Color Sorting**:
  - **Top → Bottom** & **Bottom → Top** (Hue, Brightness, Saturation, Warmth).
  - **2D Gradient** (Sunset → Ocean, 2D Rainbow Matrix, Daylight → Midnight, Aurora Glass, Custom Two-Tone + angle control) solved via 2-opt OKLab field assignment.
  - **Center → Outward** radial bloom (Brightest, Darkest, Vibrant, or Custom Anchor Color).
  - **Custom Drag & Drop** tile swapping + shuffle.
- **Grid Shapes & High-Res Export**:
  - **Square** (`N×N`) or **Rectangle** (`16:9`, `4:3`, `3:2`, `2:3`, `9:16`, or custom columns).
  - Export **PNG / JPEG / WebP** up to `512px` per tile with optional Aero glass frame.

## Onion Architecture (`src/`)
- `src/domain/` — Pure entities, value objects, OKLab/HSL color math, grid solver, and spatial color sorting algorithms.
- `src/application/` — Ports (`IMusicSourceGateway`, `IColorExtractor`, `ICollageExporter`) and Use Cases.
- `src/infrastructure/` — YouTube Music `WEB_REMIX` Innertube client, Takeout parser, Canvas color extractor, and Canvas exporter.
- `src/shared/` — All shared reusable UI components (`components/ui/` shadcn primitives + `components/aero/` Windows Aero chrome).
- `src/presentation/` — Workbench hooks and feature views.
- `src/app/` — Next.js App Router pages and Vercel-ready Route Handlers (`/api/ytm/*`, `/api/image-proxy`).

## Scripts
```bash
npm run dev    # Start local Next.js dev server
npm test       # Run domain unit tests (Vitest)
npm run lint   # Run ESLint
npm run build  # Production build for Vercel
```
