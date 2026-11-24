# Day 11 — Permission-driven page access

## Goal

Finish the permission system started on Day 10: compute and store only per-user overrides on the backend, and make the frontend sidebar and route guards use the resolved permission list instead of comparing role strings.

## What I practiced

- sending only the user id and the desired final permission list from the client
- reading the target role from MongoDB, never from the request body
- computing `grant = sent - roleDefaults` and `deny = roleDefaults - sent`
- dropping redundant overrides and letting deny win when both arrays contain a permission
- saving only `permissionOverrides` with `$set` so later role changes still apply
- validating every permission string against `ALL_PERMISSIONS` and rejecting wildcards
- reading `user.permissions` from Redux with `useAppSelector`
- filtering sidebar items with `hasPermission(user.permissions ?? [], permission)`
- changing a route guard from `allowedRoles` to a single `permission` prop
- understanding that the login response is a snapshot of permissions

## The permission model

Role defaults are the base. `grant` and `deny` are temporary exceptions.

```
effective = ROLE_PERMISSIONS[role] + grant - deny
```

The backend resolves this once at login and sends the flat `effective` array as `user.permissions`. The frontend never needs to inspect `grant` or `deny` for access checks — the resolved array already contains both.

Example: a viewer with `invoice:read` from the role and a granted `user:read` gets both in `permissions`. The role string stays `viewer`.

## Backend

The permissions route now follows one order:

1. take `id` from the URL and `permissions` from the body
2. find the target user in MongoDB and return 404 if missing
3. authorize the caller (permission, company, self, superadmin)
4. read the role from the found document
5. get defaults from `ROLE_PERMISSIONS[role]`
6. validate every incoming string against `ALL_PERMISSIONS`
7. compute `grant` and `deny` from the sent list and the defaults
8. save only `permissionOverrides`
9. return the fresh overrides plus `effective` from `resolvePermissions`

The status route was also checked: a disabled account is rejected with `403 Account is disabled` at login, and errors must return JSON instead of leaving an empty catch.

## Frontend

### Manage user modal

The modal no longer fetches a permission detail endpoint. It works from the `user` prop alone:

- a local `ROLE_PERMISSIONS` map is used only to draw the role-default ticks
- `savedEffectives`, `grantSet`, and `denySet` come from the user object
- `draft` holds local checkbox edits
- green and red accents come from grant and deny badges
- `getChangeType` decides whether a save is a status, permission, or profile update
- delete is disabled and `onDeleted` was removed
- `UsersPage` refetches the list after a successful save

### Sidebar

Each nav item declares a permission string instead of a role list:

```
{ id: 'user', label: 'User', permission: 'user:read' }
```

The filter is:

```
!item.permission || hasPermission(user?.permissions ?? [], item.permission)
```

`?? []` prevents a crash when permissions are missing, and the wildcard `*` is handled by `hasPermission`.

### Route guard

`RoleRoute` now accepts a `permission` prop:

```
const forbidden = !!user && !!permission && !hasPermission(user.permissions ?? [], permission);
```

The Users route uses `permission="user:read"`. The same string now drives both the link and the page, so they cannot disagree.

## Why the viewer could open Users

There were three separate reasons:

1. `ProtectedRoute` only asked whether a user was logged in, so any authenticated role passed.
2. `RoleRoute` had the guard logic already, but no route imported it.
3. Role-only rules cannot honor a grant — the role stays `viewer` after the override is saved.

The fix was mostly wiring, not writing: connect the existing guard, then let one resolved permission array drive it.

## What I learned

- The frontend decides what to ask for; the backend decides what is stored and what is allowed.
- One flat permission array in Redux plus one string per page is simpler than checking role, grant, and deny separately.
- Access checks belong on the thing that mounts the page, not inside every page component.
- Permissions are a login snapshot. An override changed mid-session needs a re-login, or an `/auth/me` endpoint that returns fresh role and effective permissions.
- Demo users have empty permission arrays, so real backend login is required to test grants.
- An empty catch block is worse than an error: it makes the browser hang with no response.
- Hooks must always run in the same order; calling a navigation hook inside an `if` in `DashboardLayout` is still a bug to fix.

## Problems I hit

- `hasPermission(user?.permissions, ...)` can receive `undefined` and crash; the fix is `?? []`.
- Switching `RoleRoute` to permissions left unused `Role` and `navConfig` imports, and `dashboard/App.tsx` still passed `allowedRoles`. TypeScript caught all three.
- `npm run lint` crashes in `ts-api-utils` with `TypeError: Cannot read properties of undefined (reading 'Intrinsic')` before analyzing any file, so `npx tsc -b --pretty false` was used to verify changes.
- The sidebar and guard originally used different path names (`/team`, `/customers` versus `/dashboard/users`, `/dashboard/invoices`), so path-based role lookup could never match.

## Next learning goal

Enforce the same permission strings on every backend route, add `/auth/me` to refresh permissions without a full re-login, fix the conditional hook in `DashboardLayout`, and repair the lint tooling so checks can run again.
