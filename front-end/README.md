# SwiftRide frontend

Next.js App Router frontend for the SwiftRide shuttle bus booking system. The Spring Boot service owns the REST API; this project does not define Next.js API routes.

## Getting started

```bash
npm install
npm run dev
```

The home route is `/`. For now, routes render the shared header and footer with an empty content area. Page content will be added as the application is built.

## Source layout

- `src/app`: routes and root application files. `(site)` shares the customer header and footer across `/`, `/auth`, and `/customer`; `admin` has its own sidebar and header.
- `src/components`: shared UI, layout, and common components.
- `src/lib`: shared API and utility helpers.
- `src/hooks`, `src/types`, `src/constants`: shared application code when needed.
- `public`: static assets, including `images`, `icons`, and `fonts`.

Use `@/*` for imports from `src/`. Configuration and environment files stay at the project root.

## Checks

```bash
npx tsc --noEmit
npm run lint
npm run build
```
