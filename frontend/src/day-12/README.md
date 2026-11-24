# Day 12 — Invoice backend integration and frontend cleanup

## Goal

Connect the Invoices page to the real backend, remove all remaining dummy data from the frontend, and align the invoice edit flow with the change-detection pattern used for users.

## What I practiced

- mounting a new Express route for invoices and registering it in the app
- reading a paginated, company-scoped invoice list from MongoDB
- replacing dummy frontend data with a real fetch and TanStack Table rendering
- fixing a Vite module resolution error caused by an unconfigured alias
- rebuilding a modal with Tailwind instead of a third-party component library
- deriving a save action from which fields changed
- removing dummy JSON and helper files once real endpoints exist
- updating static dashboard cards to show backend counts

## Backend

- `GET /api/invoices` returns company-scoped invoices with pagination, total count, and revenue stats.
- route is protected by `verifyJwt` and scopes by `companyId` from the token.
- Invoice model stores money in minor units and is indexed by company and issue date.

## Frontend

- `Invoices.tsx` fetches from `/api/invoices` and renders the table from the returned `Invoice` array.
- fixed `@/components` import to the configured `@Components` alias.
- `ManageInvociesModal.tsx` rebuilt with Tailwind and change detection (`status`, `payment`, `update`).
- `lib/invoices.ts` added to match `usermanagement.ts` request style.
- all dummy JSON and data helper files deleted; consumers updated.
- `OverviewPage.tsx` now fetches real user and invoice counts.

## Problems hit

- unresolved `@/` alias broke the whole Invoices module before data loading.
- status-only updates targeted a non-existent `/status` endpoint; routed through the main endpoint.
- dummy data masked missing backend integration until removed.

## Next learning goal

- add PUT and DELETE endpoints for invoices
- refresh permissions without a full re-login
- continue replacing static pages with backend-driven data