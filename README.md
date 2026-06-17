# Ethiopian Jurisdiction Explorer

A single-page React application for exploring Ethiopia's administrative jurisdiction hierarchy through cascading dropdowns, an interactive tree view, and search.

## Live Demo

Deploy this project to Vercel or Netlify and add your live URL here.

## Setup

```bash
npm install
npm run dev
```

Open `http://localhost:5173` in your browser.

### Production build

```bash
npm run build
npm run preview
```

## Tech Choices

- **Vite + React + TypeScript** — fast client-only SPA with strong typing for API responses
- **Tailwind CSS** — lightweight styling without a heavy component library
- **Custom hooks** — data fetching isolated in `useJurisdictionDropdown`, `useJurisdictionTree`, `useBreadcrumb`, and `useJurisdictionSearch`
- **Centralized API layer** — all requests live in `src/services/jurisdictionApi.ts`

## Features

### Task 1 — Cascading Dropdowns
- Dynamically renders dropdown levels based on `has_children` (not hardcoded depth)
- Clears child dropdowns when a parent changes
- Shows breadcrumb path for the selected jurisdiction
- Handles chartered cities (Addis Ababa, Dire Dawa) that skip the ZONE level

### Task 2 — Tree Visualization
- Loads the full Ethiopian jurisdiction tree (748 nodes)
- Collapsible tree with lazy child rendering
- Color-coded level badges
- Child counts on collapsed nodes
- Highlights and expands the path for the current dropdown selection

### Task 3 — Search (Bonus)
- Debounced search using the explore endpoint
- Results show full breadcrumb paths
- Clicking a result syncs dropdowns and tree highlighting

## API Endpoints Used

Base URL: `https://api.onestop.et/api/v1`

| Endpoint | Purpose |
|----------|---------|
| `GET /lookups/jurisdictions/dropdown` | Load regions and child dropdown options |
| `GET /lookups/jurisdictions/explore?country_code=ET` | Full jurisdiction tree |
| `GET /lookups/jurisdictions/explore?jurisdiction_id={uuid}` | Breadcrumb / ancestry path |
| `GET /lookups/jurisdictions/explore?search={name}&country_code=ET` | Search jurisdictions |

## Project Structure

```
src/
  components/     UI components (dropdowns, tree, search, breadcrumb)
  hooks/          Data-fetching and selection logic
  services/       API client
  types/          TypeScript interfaces for API responses
  utils/          Tree normalization and helpers
```

## Manual Test Checklist

- [ ] Oromia → Jimma → Agaro Town shows Region → Zone → Woreda dropdowns
- [ ] Addis Ababa → Bole Sub-City shows Region → Woreda only (no Zone)
- [ ] Changing a parent clears child dropdowns
- [ ] Tree expands and highlights the selected path
- [ ] Search result click updates dropdowns and tree

## What I Would Improve With More Time

- Virtualized tree rendering for smoother performance on very large expanded trees
- Unit tests for tree normalization and dropdown path hydration
- Click-to-select in the tree (currently expand/collapse only)
- Retry fuzzy/partial search if the API supports it
- Accessibility improvements (keyboard navigation for tree and selects)

## Deployment

### Vercel
1. Push to GitHub
2. Import the repo in Vercel
3. Build command: `npm run build`
4. Output directory: `dist`

### Netlify
1. Push to GitHub
2. Connect repo in Netlify (build settings are in `netlify.toml`)
3. Build command: `npm run build`
4. Publish directory: `dist`

Production uses `/api` as the API base URL (see `.env.production`). `netlify.toml` proxies `/api/*` to `https://api.onestop.et/api/v1/*` to avoid browser CORS issues on the deployed site.

## Submission Notes

- Create a **private GitHub repository** and invite `ashtishad` as a collaborator
- Submit the live demo URL and a `.zip` of the source code
