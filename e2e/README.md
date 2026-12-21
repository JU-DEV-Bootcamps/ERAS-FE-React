# End-to-end tests (Playwright)

The E2E tests open the **production build** of ERAS v3 in a real browser and use it as a person does. The
strategy, its decisions and its follow-ups are in the proposal of the change
`727-add-playwright-e2e-react-client` in the parent ERAS repository (`openspec/changes/`, or
`openspec/changes/archive/` once archived), issue [ERAS#727](https://github.com/JU-DEV-Bootcamps/ERAS/issues/727). E2E tests carry **no AC key**: each Acceptance Criterion is proven by its unit test (`AGENTS.md`
§7.3); E2E proves that the pieces work together.

Every command below runs from `ERAS-FE-React/` in Git Bash, unless it says otherwise.

## The two modes

|              | Mocked: `npm run e2e`                            | Full stack: `npm run e2e:fullstack`                                     |
| ------------ | ------------------------------------------------ | ----------------------------------------------------------------------- |
| App          | `vite build`, served by `vite preview` on 5173   | The same                                                                |
| Login        | Keycloak faked by Playwright (unsigned token)    | The real local Keycloak (realm `ERAS`) with the seed users              |
| API          | MSW handlers (`src/features/*/test-handlers.ts`) | A second backend on **5080**, on its own database container (**5433**)  |
| Needs        | Nothing                                          | Docker, the local Keycloak, the E2E backend, `e2e/.env.e2e` (all below) |
| When it runs | Whenever you want                                | **On demand only**: never from `npm test` or the gates                  |

Both modes run the same specs (`e2e/*.spec.ts`); each spec imports `test` and `expect` from `e2e/fixtures/test.ts`,
and the mode comes from the configuration, never from the spec. Port 5173 must be free (stop `npm run dev`): E2E
always tests the build. Your own backend and database keep running untouched.

```bash
npm run e2e                           # mocked, Chromium
```

After a run, `playwright-report/` has the HTML report (git-ignored); the run prints how to open it.

## Full stack, step by step

### 1. Credentials (once)

```bash
cp -n e2e/.env.e2e.sample e2e/.env.e2e   # -n: never overwrites an existing .env.e2e
```

Fill in **`e2e/.env.e2e`** (git-ignored) with the four seed users of the parent's `Keycloak/realm-export.json`
(`admin@eras.local`, `officer@eras.local`, `professional@eras.local`, `guest@eras.local`). Write the passwords
**your local Keycloak** accepts: Keycloak imports `realm-export.json` only when the realm is created, so an older
local realm can have other passwords (check one at http://localhost:18080/realms/ERAS/account; reset them in the
admin console, realm ERAS → Users → Credentials, with **Temporary** off).

- Never put a value in `e2e/.env.e2e.sample`: it is committed and keeps the variable names only.
- No spaces around `=` or at the end of a line; use double quotes only when a value has a `#`.
- The variables can also come from the shell (CI will use its secrets that way).

### 2. The local Keycloak

The Keycloak of the parent's `docker-compose.yml` on http://localhost:18080, with the client `eras-fe-react`
(`AGENTS.md` §3.3, "Local Keycloak client").

### 3. The E2E database and backend

```bash
docker compose -f e2e/docker-compose.e2e.yml up -d --wait   # PostgreSQL 15 on 127.0.0.1:5433, database eras_e2e
```

Then, in **its own terminal** (leave it running), start a second backend on that database:

```bash
cd ../ERAS-BE && POSTGRES_HOST=127.0.0.1 POSTGRES_PORT=5433 POSTGRES_DB=eras_e2e POSTGRES_USER=eras_e2e POSTGRES_PASSWORD=eras_e2e dotnet run --no-build --project src/Eras.Api/Eras.Api.csproj --launch-profile http -- --urls http://localhost:5080
```

- It is ready when it prints `Now listening on: http://localhost:5080`.
- `eras_e2e` is a throwaway password of a container bound to this machine only; it is not a secret.
- `--no-build` reuses your last backend build, so it also works while your own backend runs. Build first
  (`dotnet build` in `ERAS-BE`, with your own backend stopped) if you never built it or the backend changed.
- **On a new database, start it twice** (ERAS#730): the first start applies every migration and then stops with
  `42P07: relation "verasevaluationdetails" already exists`; the second start works. The data is kept between
  runs, so this happens only after a reset.

PowerShell instead of Git Bash (close this terminal afterwards: the variables stay set in it):

```powershell
cd ..\ERAS-BE
$env:POSTGRES_HOST='127.0.0.1'; $env:POSTGRES_PORT='5433'; $env:POSTGRES_DB='eras_e2e'; $env:POSTGRES_USER='eras_e2e'; $env:POSTGRES_PASSWORD='eras_e2e'
dotnet run --no-build --project src/Eras.Api/Eras.Api.csproj --launch-profile http -- --urls http://localhost:5080
```

### 4. Run

```bash
npm run e2e:fullstack
```

The `setup` project runs first:

1. It stops with **"localhost only"** unless the app, `E2E_BACKEND_URL` and the Keycloak URL of
   `public/config.json` are on this machine, so full stack can never log in against Stage or production.
2. It stops with **"Start the stack"** unless Keycloak answers and the backend answers a call without a token
   with 401.
3. It logs in once per role through the real Keycloak form and saves the session in `e2e/.auth/<role>.json`
   (git-ignored, rewritten on every run). The app keeps its tokens in memory, so the file holds only Keycloak's
   session cookie.

If the setup fails, no full-stack test runs. Full stack records **no trace** (a trace would hold the passwords,
the real tokens and the Keycloak session); a failed test keeps a screenshot in `test-results/` instead. To debug
one run, `npm run e2e:fullstack -- --trace on` records traces with that data: keep them on your machine and delete
them afterwards.

`E2E_BACKEND_URL` changes where the preview sends `/api` (default `http://localhost:5080`); it must stay on
`localhost`. Set it in the shell or uncomment it in `e2e/.env.e2e`.

### 5. Stop and reset

```bash
docker compose -f e2e/docker-compose.e2e.yml stop      # stop, keep the data (next time: one backend start)
docker compose -f e2e/docker-compose.e2e.yml down -v   # reset: remove the container and its data
```

Stop the E2E backend with Ctrl+C in its terminal. After a reset, the next start needs the two backend starts of
step 3. Reset only when a test needs an empty database: the Home smoke test only reads.

## Firefox

Chromium is the default. Firefox is optional and needs its browser once:

```bash
npx playwright install firefox
npm run e2e -- --project=firefox
```

## Tags

Tags use Playwright's `tag` option, never the title (titles starting with `[` are reserved for AC keys in unit
tests).

| Tag                 | Rule                                                                                           |
| ------------------- | ---------------------------------------------------------------------------------------------- |
| `@<feature-folder>` | **Exactly one** per test: its folder in `src/features/` (`@home`, `@account-information`)      |
| `@smoke`            | Optional: only the critical flows (the app opens, login, Home). Few and fast                   |
| `@readonly`         | Optional: the test creates, edits and deletes nothing. Only these could run against production |

```bash
npm run e2e -- --grep @home           # the tests of one feature
npm run e2e -- --grep @smoke          # the smoke tests
```

There are no tags for the mode or the role. The Home smoke test (`e2e/home.spec.ts`) is `@smoke @home @readonly`.

## Files

| Path                                         | What it is                                                                   |
| -------------------------------------------- | ---------------------------------------------------------------------------- |
| `playwright.config.ts`                       | Mocked mode                                                                  |
| `playwright.fullstack.config.ts`             | Full-stack mode (sets `E2E_MODE=fullstack`, loads `.env.e2e`)                |
| `vite.preview.config.ts`                     | Full stack only: the preview's `/api` proxy to `E2E_BACKEND_URL`             |
| `docker-compose.e2e.yml`                     | The E2E database container                                                   |
| `fixtures/test.ts`                           | The `test` every spec imports, with the `role` option (`test.use({ role })`) |
| `fixtures/mocked.ts`, `fake-keycloak.ts`     | Mocked mode: the synthetic users, the MSW handlers and the fake Keycloak     |
| `fullstack/auth.setup.ts`, `stack-checks.ts` | Full stack: the checks and the logins                                        |
| `*.spec.ts`                                  | The tests                                                                    |
