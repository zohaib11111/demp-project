# Momentic Demo App

A small Next.js + Supabase sandbox app with a real auth flow, a task list, a cart and checkout, a contact form and a settings page. Used for end-to-end testing demos.

## Setup

1. **Create a Supabase project** at https://supabase.com/dashboard.
2. **Run the schema.** Open the SQL editor, paste the contents of `supabase/schema.sql` and run it. It creates the tables, Row Level Security policies and a trigger that adds a `profiles` row for each new user. It is safe to run again.
3. **Turn off email confirmation.** Go to Authentication > Sign In / Providers > Email and turn off "Confirm email". This is a test project, so sign up should log the user in straight away.
4. **Set the redirect URL** (only needed for forgot password). Go to Authentication > URL Configuration, set Site URL to `http://localhost:3000` and add `http://localhost:3000/auth/callback` to Redirect URLs.
5. **Add environment variables.** Copy `.env.example` to `.env.local` and fill in:

   | Variable | Where to find it |
   | --- | --- |
   | `NEXT_PUBLIC_SUPABASE_URL` | Project Settings > API > Project URL |
   | `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Project Settings > API Keys > `anon` public key (or the publishable key) |
   | `SUPABASE_SERVICE_ROLE_KEY` | Project Settings > API Keys > `service_role` key (or a secret key). Server only. |
   | `TEST_USER_EMAIL` | Any email for the test user, for example `test@example.com` |
   | `TEST_USER_PASSWORD` | At least 8 characters |

6. **Install and seed the test user.**

   ```bash
   npm install
   npm run seed:test-user
   ```

   This creates a confirmed user with `TEST_USER_EMAIL` / `TEST_USER_PASSWORD` (or updates the password if it exists) and resets their data: display name "Test User", 3 tasks ("Write report" High, "Book flights" Medium, "Pay rent" High and done), an empty cart, no orders and no contact messages. Run it again any time to get back to this state.

## Run locally

```bash
npm run dev
```

Open http://localhost:3000. Log in with the test user, or sign up a new account.

Other scripts:

- `npm run build` - production build (type checks the project)
- `npm run start` - run the production build
- `npm run lint` - ESLint

## Pages

- `/login`, `/signup`, `/forgot-password`, `/reset-password`
- `/app/tasks` - add, edit, complete, delete and filter tasks
- `/app/shop` - add products to a cart, checkout at `/app/shop/checkout`; orders over $50 get 10% off
- `/app/contact` - contact form with validation
- `/app/settings` - change display name, delete all tasks, cart and orders

`proxy.ts` (Next.js 16's name for middleware) redirects logged-out users from `/app` pages to `/login`, and logged-in users from `/login` and `/signup` to `/app`.

## CI pipeline

`.github/workflows/momentic-e2e.yml` runs the Momentic end-to-end tests (in `tests/`) on GitHub Actions. It runs on every pull request into `main` (when it is opened, gets new commits or is reopened), and you can start it by hand from the **Actions** tab with **Run workflow**.

It is one job on an Ubuntu machine, stopped after 20 minutes. In order, it:

1. **Checks out the code.** It downloads the repo onto the CI machine.
2. **Sets up Node.js 22.** It also caches npm downloads so later runs install faster.
3. **Installs dependencies** with `npm ci`, using the exact versions in `package-lock.json`.
4. **Installs Chromium**, the browser Momentic controls during the tests. `momentic` is not in `package.json`, so `npx` downloads the latest CLI each run.
5. **Resets the test data** with `npm run seed:test-user`, so every run starts with the same test user, tasks and empty cart.
6. **Builds the app** with `npm run build`. This also catches type errors.
7. **Starts the app** on http://localhost:3000 in the background and waits up to 60 seconds for `/login` to respond. If the app never comes up, the step prints the app's log and fails.
8. **Runs the tests** with `npx momentic run --env ci ...`. The `ci` environment in `momentic.config.yaml` points at http://localhost:3000 and reads `TEST_USER_EMAIL` / `TEST_USER_PASSWORD` from the job's environment, because there is no `.env` file in CI. `signup-password-reset-email` is skipped (`--exclude`) until Supabase has custom SMTP set up. Each test that signs up adds a new user to your Supabase project.
9. **Uploads the results to Momentic**, even when tests fail, so you can replay each run in the Momentic dashboard.
10. **Saves `test-results/` as a GitHub artifact** for 7 days, also even when tests fail. You can download it from the bottom of the run's page.

The job needs these repository secrets (**Settings > Secrets and variables > Actions**): `MOMENTIC_API_KEY`, `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `TEST_USER_EMAIL` and `TEST_USER_PASSWORD`. Use the same values as your `.env.local`, plus a Momentic API key from https://app.momentic.ai/settings/api-keys.
