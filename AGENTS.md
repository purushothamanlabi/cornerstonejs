# Repository Guidelines

## Project Structure & Module Organization
This repository is a minimal Next.js 14 medical viewer built around CornerstoneJS.

- `app/` contains the App Router entry points, global styles, and the home page.
- `components/` contains UI components. Viewer-specific UI lives in `components/viewer/`.
- `lib/cornerstone/` contains Cornerstone initialization, DICOMweb helpers, viewer config, and the local polyseg stub used to avoid optional wasm build issues.

Keep new code grouped by feature. For example, viewer UI belongs in `components/viewer/`, while runtime helpers belong in `lib/cornerstone/`.

## Build, Test, and Development Commands
- `npm install`: install dependencies.
- `npm run dev`: start the local development server at `http://localhost:3000`.
- `npm run build`: create a production build and catch type or bundling issues.
- `npm run start`: run the production build locally.
- `npm run lint`: run Next.js ESLint checks.

Use repo-root scripts only. Avoid undocumented one-off commands for routine work.

## Coding Style & Naming Conventions
Use TypeScript and React function components throughout. Follow the existing style:

- 2-space indentation in TS, TSX, and CSS.
- `PascalCase` for React components such as `CornerstoneViewer.tsx`.
- `camelCase` for hooks and utilities such as `useCornerstoneViewer.ts` and `initCornerstone.ts`.
- Keep Cornerstone browser-only code behind `'use client'`.
- Prefer small, focused modules over one large viewer file.

Run `npm run lint` before submitting changes.

## Testing Guidelines
No automated test framework is configured yet. Until one is added, validate changes with:

- `npm run lint`
- `npm run build`
- manual verification in `npm run dev`

When adding tests, use a single framework consistently and name files `*.test.ts` or `*.test.tsx`. Prioritize viewer initialization, tool switching, resize behavior, and error-state handling.

## Commit & Pull Request Guidelines
Git history is not available in this workspace, so use conventional, imperative commit subjects such as `feat: add retry state` or `fix: clean up tool group on unmount`.

Pull requests should include:

- a short summary of the change
- the reason for it
- validation steps
- screenshots for UI updates

## Security & Configuration Tips
Do not commit secrets, PHI, or machine-specific paths. If environment-specific DICOM endpoints are added later, store them in ignored files such as `.env.local` and document required variables clearly.
