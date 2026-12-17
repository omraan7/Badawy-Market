# Supermarket Frontend

Next.js (App Router) + TypeScript + Tailwind CSS. Arabic (RTL, default) and English (LTR).
Customer website + admin dashboard, connected to the supermarket backend (separate project).

## 1. Install and run

```bash
npm install
cp .env.example .env.local     # set API_URL
npm run dev                    # http://localhost:3001  (backend should run on http://localhost:3000)
npm run typecheck && npm run lint && npm run build
```

Backend `.env` needs `FRONTEND_URL=http://localhost:3001` (the address you open in the browser).

## 2. Environment variables

| Variable | Meaning |
|---|---|
| `API_URL` | Address of the backend project, e.g. `https://your-backend.vercel.app` (no trailing slash, no `/api/v1`). |

The browser never calls the backend directly: `next.config.ts` proxies `/api/v1/*` on this site to `API_URL`.
Because of that, the login cookie belongs to this site (works in every browser, no CORS needed).

## 3. Login cookie

`POST /api/v1/admin/auth/login` -> the **backend** sets the httpOnly cookie `sm_token`.
- `src/middleware.ts` redirects admin pages to the login page when the cookie is missing.
- `src/app/[locale]/admin/(panel)/layout.tsx` validates it with `GET /admin/auth/me` (expired/invalid -> login page).
- `src/lib/api.ts` redirects to login when an admin request returns 401.
- Logout calls `POST /api/v1/admin/auth/logout`, which clears the cookie.
The token is never readable by JavaScript and is never stored in localStorage. Browser requests send `X-Auth-Mode: cookie`,
so the backend also leaves the JWT out of the login / change-password / change-email response bodies.

## 4. Folder structure

```
messages/            ar.json, en.json  (all interface texts)
src/config/          store.config.ts   (name, colors, logo, currency, menu...)
src/app/[locale]/    (store)/ customer pages · admin/(auth)/ login pages · admin/(panel)/ dashboard pages
src/features/        products, categories, store, inventory, auth  (each: api.ts, types.ts, components/)
src/components/      ui/ (buttons, fields, modal) · shared/ · storefront/ · admin/
src/lib/             api.ts (the ONLY API client), utils.ts, errors.ts, upload.ts
src/i18n/ + providers/   translations and toast/i18n providers
```

## 5. Where API requests are

`src/lib/api.ts` is the single API client. Each feature has its own `src/features/<name>/api.ts`
(one function per backend endpoint) and `types.ts` (response/request types).

## 6. Change the supermarket name

`src/config/store.config.ts` -> `name` (search `CUSTOMIZE:`). When the owner saves a store name in
Admin > Settings, that name is shown instead. Replace `public/logo.svg` (or change `logoPath`) for the logo.

## 7. Change colors

`src/config/store.config.ts` -> `colors`. They become CSS variables (`--primary`, `--secondary`, `--accent`...)
and Tailwind classes (`bg-primary`, `text-secondary`, `bg-accent`).

## 8. Change button labels and translations

`messages/ar.json` and `messages/en.json` (same keys in both). Menu items are listed in `store.config.ts`
(`navigation`) and the admin sidebar in `src/components/admin/admin-shell.tsx`. Product and category names
are shown exactly as stored in the backend (one language).

## 9. Add a new page or component

- Customer page: create `src/app/[locale]/(store)/<name>/page.tsx`, add a link in `store.config.ts` `navigation`
  and a label in both `messages` files.
- Admin page: create `src/app/[locale]/admin/(panel)/<name>/page.tsx` and add it to the list in `admin-shell.tsx`.
- Texts: server components use `getT(locale)` (`src/i18n/server.ts`), client components use `useI18n()`.

## 10. Deploy to Vercel

1. Deploy the backend project first and copy its URL.
2. Push this folder to Git and import it in Vercel (Framework: Next.js).
3. Add `API_URL` = the backend URL. Deploy.
4. In the **backend** project set `FRONTEND_URL` to this site's address (every domain users open, comma separated),
   then redeploy the backend.
