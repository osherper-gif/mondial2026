# MONDIAL 2026 - Project Audit

Phase: 0 Audit
Date: 2026-06-02
Root: C:\Users\Administrator\Desktop\World Cup\mondial2026

## Project Structure

Generated directories `node_modules/` and `dist/` are intentionally excluded from this source audit tree.

```text
mondial2026/
├─ docs/
│  └─ project-audit.md
├─ public/
│  ├─ favicon.svg
│  └─ icons.svg
├─ src/
│  ├─ app/
│  │  └─ AppContext.tsx
│  ├─ assets/
│  │  ├─ hero.png
│  │  ├─ react.svg
│  │  └─ vite.svg
│  ├─ components/
│  │  ├─ Badge.tsx
│  │  ├─ BottomNav.tsx
│  │  ├─ Button.tsx
│  │  ├─ Card.tsx
│  │  ├─ Countdown.tsx
│  │  ├─ Header.tsx
│  │  └─ ScoreInput.tsx
│  ├─ mock/
│  │  └─ data.ts
│  ├─ pages/
│  │  ├─ GroupAdminPage.tsx
│  │  ├─ HomePage.tsx
│  │  ├─ LandingPage.tsx
│  │  ├─ LeaderboardPage.tsx
│  │  ├─ PredictionsPage.tsx
│  │  ├─ ProfileSetupPage.tsx
│  │  ├─ RulesPage.tsx
│  │  └─ SuperAdminPage.tsx
│  ├─ styles/
│  │  ├─ global.css
│  │  └─ tokens.css
│  ├─ types/
│  │  └─ index.ts
│  ├─ App.css
│  ├─ App.tsx
│  ├─ index.css
│  └─ main.tsx
├─ eslint.config.js
├─ HOW_TO_RUN.txt
├─ index.html
├─ package-lock.json
├─ package.json
├─ README.md
├─ tsconfig.app.json
├─ tsconfig.json
├─ tsconfig.node.json
└─ vite.config.ts
```

## Dependencies

Runtime dependencies:

```json
{
  "react": "^19.2.6",
  "react-dom": "^19.2.6",
  "react-router-dom": "^6.30.4"
}
```

Development dependencies:

```json
{
  "@eslint/js": "^10.0.1",
  "@types/node": "^24.12.3",
  "@types/react": "^19.2.14",
  "@types/react-dom": "^19.2.3",
  "@vitejs/plugin-react": "^6.0.1",
  "eslint": "^10.3.0",
  "eslint-plugin-react-hooks": "^7.1.1",
  "eslint-plugin-react-refresh": "^0.5.2",
  "globals": "^17.6.0",
  "typescript": "~6.0.2",
  "typescript-eslint": "^8.59.2",
  "vite": "^8.0.12"
}
```

Scripts:

```json
{
  "dev": "vite",
  "build": "tsc -b && vite build",
  "lint": "eslint .",
  "preview": "vite preview"
}
```

Toolchain note: initial build failed because `tsc` was not resolvable and then because Vite/Rolldown was missing the Windows native optional dependency. A clean reinstall of `node_modules` and `package-lock.json` fixed the toolchain.

## Routing Analysis

Routing is configured directly in `src/App.tsx` using `BrowserRouter`, `Routes`, `Route`, `Navigate`, and `useLocation` from `react-router-dom`.

Routes currently defined:

```text
/              -> LandingPage
/profile-setup -> ProfileSetupPage
/home          -> HomePage, requires isLoggedIn
/predictions   -> PredictionsPage, requires isLoggedIn
/leaderboard   -> LeaderboardPage, requires isLoggedIn
/rules         -> RulesPage, requires isLoggedIn
/admin         -> GroupAdminPage, requires group_admin or super_admin
/super-admin   -> SuperAdminPage, requires super_admin
*              -> redirect to /
```

Shell behavior:

- `Header` is shown for `/home`, `/predictions`, `/leaderboard`, `/rules`, `/admin`, and `/super-admin`.
- `BottomNav` is shown on shell routes only when logged in.
- Route protection exists, but is inline in `App.tsx` rather than separated into `ProtectedRoute` / `AdminRoute` helpers.

Current auth source:

- `src/app/AppContext.tsx` stores `currentUser` and `isLoggedIn` in React state.
- `login()` loads `MOCK_CURRENT_USER` from `src/mock/data.ts`.
- `logout()` clears local state.

## TypeScript Analysis

TypeScript configuration uses project references:

```text
tsconfig.json -> tsconfig.app.json, tsconfig.node.json
```

Key compiler settings:

- `target`: `es2023`
- `module`: `esnext`
- `moduleResolution`: `bundler`
- `jsx`: `react-jsx`
- `strict` is not explicitly enabled.
- `noUnusedLocals`, `noUnusedParameters`, `noFallthroughCasesInSwitch`, and `erasableSyntaxOnly` are enabled.

TypeScript result:

```text
npx tsc -b
```

Passed with no reported TypeScript errors.

Current domain types are in `src/types/index.ts` and include:

- `UserRole`: `user`, `group_admin`, `super_admin`
- `User`
- `MatchStatus`
- `Stage`
- `Team`
- `Match`
- `Prediction`
- `Group`
- `LeaderboardEntry`

The current `User` type uses a single `groupId`. Future multi-group membership should be modeled separately with memberships rather than expanding this field.

## Build Analysis

Command:

```text
npm run build
```

Result after clean dependency reinstall:

```text
> mondial2026@0.0.0 build
> tsc -b && vite build

vite v8.0.16 building client environment for production...
✓ 36 modules transformed.
dist/index.html                   0.63 kB | gzip:  0.40 kB
dist/assets/index-2I1oSuYd.css    3.85 kB | gzip:  1.41 kB
dist/assets/index-B77ml7fy.js   276.06 kB | gzip: 80.64 kB
✓ built in 413ms
```

Build status: PASS.

## Missing Pieces

Infrastructure and architecture gaps before Firebase/auth work:

- No `docs/` architecture set yet beyond this audit document.
- No `.env.example` exists yet.
- No Firebase placeholder service exists yet.
- No `src/services/` layer exists yet.
- No dedicated auth, user, group, or permissions services exist yet.
- No separated `ProtectedRoute`, `AdminRoute`, or `AppRoutes` modules exist yet.
- No explicit `UserProfile`, `GroupMembership`, or Firebase-ready role/status model exists yet.
- No multi-group membership model exists yet.
- No Git foundation was audited or modified during Phase 0.

Existing product/mock pieces:

- Mock users, group, matches, predictions, leaderboard, and opening date exist in `src/mock/data.ts`.
- Pages and UI components exist and should be preserved during infrastructure work.

## Firebase Readiness

Current readiness: partial.

Ready:

- Vite environment is suitable for `VITE_*` Firebase variables.
- React Router is already present.
- App state is centralized enough to bridge toward an auth provider.
- Mock data is separated under `src/mock/`.

Not ready yet:

- Auth is not abstracted behind a service.
- User/group data access is not abstracted behind services.
- Permissions are currently embedded in route rendering logic.
- Current roles are lowercase UI roles, while the planned model requires `SUPER_ADMIN`, `GROUP_ADMIN`, and `USER`.
- Current user model assumes one `groupId`; planned architecture should support multiple memberships.
- No Firebase initialization placeholder or environment contract exists.

## Architecture Recommendations

Recommended next changes should stay infrastructure-only and preserve Claude's UI:

1. Establish Git foundation before functional changes.
2. Add architecture documentation for auth, permissions, Firebase migration, and roadmap.
3. Introduce Firebase-ready domain models without deleting current UI mock types prematurely.
4. Add a `src/services/` layer backed by mock data first: `authService`, `userService`, `groupService`, and `permissionsService`.
5. Extract route guards only if needed, keeping route paths, screen names, and rendered pages unchanged.
6. Keep mock data intact and adapt services around it during Phase A.
7. Add `.env.example` and a placeholder `src/services/firebase.ts` without real Firebase keys.
8. Preserve UI files, CSS, layouts, and visual behavior during all infrastructure work.