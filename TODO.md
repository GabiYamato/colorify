# Colorify Structured To-Dos

- [x] **Experiment & Research**: Verify YouTube Music `WEB_REMIX` Innertube playlist, single song, search, and `544×544` CORS-enabled album art URLs against `PLWDGpLxn4FBY`.
- [x] **Project Scaffold**: Initialize Next.js 16 + TypeScript + Tailwind CSS + shadcn/ui Radix primitives + Vitest.
- [x] **Domain Layer (`src/domain/`)**: Implement entities, value objects, OKLab/HSL color math, square/rectangle grid solver, and 5 sorting modes (`top-to-bottom`, `bottom-to-top`, `gradient`, `center-outward`, `custom`).
- [x] **Application Layer (`src/application/`)**: Define ports and implement `ImportMusicSourceUseCase`, `AnalyzeTrackColorsUseCase`, and `BuildCollageUseCase`.
- [x] **Infrastructure Layer & Next.js Route Handlers (`src/infrastructure/`, `src/app/api/`)**: Build YTM Innertube client (with continuation pagination), Takeout CSV/text parser, Canvas pixel color extractor, Canvas high-res exporter, and `/api/ytm/*` + `/api/image-proxy`.
- [x] **Shared Components (`src/shared/`)**: Build Windows Aero glass UI primitives (`ui/` + `aero/`).
- [x] **Presentation Layer (`src/presentation/`)**: Build `SourceImporterPanel`, `SortControlsPanel`, `CollageCanvasStage` (drag-and-drop + export), and `TrackPaletteDrawer`.
- [x] **Verification & Git**: Pass unit tests, TypeScript check, ESLint, Next.js production build, live browser verification, and commit to Git.
