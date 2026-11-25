# PolyGen Frontend

React + Vite + Three.js frontend for the PolyGen Text-to-3D Asset Pipeline.

## Prerequisites

- Node.js 18+ and npm
- Backend running on http://127.0.0.1:8000 (optional for UI testing)

## Setup

```bash
cd PolyGen/frontend
npm install
cp .env.example .env  # Edit with your backend URL
```

## Development

```bash
npm run dev
```

Opens at http://localhost:5173 (or next available port).

## Build

```bash
npm run build
```

Output in `dist/` directory.

## Preview Production Build

```bash
npm run preview
```

## Testing

No automated tests yet. Manual testing:
1. Open dev server URL
2. Verify 3D viewer renders (cube should be visible)
3. Test rotate/zoom/pan controls
4. Test responsive layout (resize browser)
5. Test reduced motion (DevTools → Rendering → Emulate CSS media feature prefers-reduced-motion)

## Demo Mode

Add `?demo=completed` to the URL to see sample data in the UI (dev only, tree-shaken from production).

## Notes

- Backend API base URL is configured via `VITE_API_BASE_URL` env var
- Default backend: http://127.0.0.1:8000
- The frontend proxies `/api` requests to the backend in dev mode