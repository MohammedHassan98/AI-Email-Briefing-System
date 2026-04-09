# AI Email Briefing System

TypeScript + Express service that pulls at-risk student records from Supabase, asks Claude to draft advisor-ready briefings, sends them with Resend, and handles simple reply commands from advisor emails.

## Setup

1. Install dependencies:

```bash
npm install
```

2. Copy the environment template and fill in your real values:

```bash
cp .env.example .env
```

3. Run the app locally:

```bash
npm run dev
```

4. Build for production:

```bash
npm run build
```

## Project Structure

```text
src/
├─ app.ts
├─ index.ts
├─ config/
├─ lib/clients/
├─ modules/
│  ├─ advisors/
│  ├─ ai/
│  ├─ briefings/
│  ├─ health/
│  ├─ notifications/
│  ├─ students/
│  └─ webhooks/
└─ shared/
   ├─ errors/
   ├─ types/
   └─ utils/
```

- `config/` holds environment-driven settings and defaults.
- `lib/clients/` owns SDK client creation for external services.
- `modules/` keeps feature logic grouped by behavior instead of by file type.
- `shared/` contains small reusable primitives used across features.

## Environment Variables

Required:

```env
SUPABASE_URL=
SUPABASE_KEY=
CLAUDE_API_KEY=
RESEND_API_KEY=
RESEND_FROM=
RESEND_WEBHOOK_SECRET=
BRIEFING_ADMIN_TOKEN=
PORT=3000
```

Optional:

```env
CLAUDE_MODEL=claude-opus-4-6
SUPABASE_STUDENTS_TABLE=students
SUPABASE_ADVISORS_TABLE=advisors
SUPABASE_ADVISOR_ACTIONS_TABLE=advisor_actions
SUPABASE_BRIEFING_RUNS_TABLE=briefing_runs
```

## Expected Supabase Tables

`students`
- `id`
- `advisor_id`
- `first_name`
- `last_name`
- `email`
- `risk_level`
- `risk_reason`
- `last_activity_at`
- `notes`
- `is_at_risk`

`advisors`
- `id`
- `name`
- `email`
- `is_active`
- `timezone`

`advisor_actions`
- `advisor_id`
- `action`
- `student_id`
- `created_at`

`briefing_runs`
- `advisor_id`
- `status`
- `details`
- `created_at`

## Endpoints

`GET /health`
- Returns `{ "status": "ok" }`.

`GET /test-briefing`
- Manually runs the briefing workflow.
- Optional query: `advisorId=123` to target a single advisor.
- Without `advisorId`, the endpoint runs the workflow for all active advisors.

`POST /webhook/resend`
- Accepts inbound reply payloads from Resend.
- Requires a valid Resend webhook signature (`svix-id`, `svix-timestamp`, `svix-signature`).
- Direct commands handled immediately: `CALL`, `REF`, `DONE`, `1`, `2`, `3`.
- Free-form replies fall back to Claude for classification before logging.

## Daily Schedule

The cron job runs every day at `7:45 AM` Central Time (`America/Chicago`).

## Local Verification

1. `npm run build`
2. Start the app with `npm run dev`
3. Visit `http://localhost:3000/health`
4. Trigger a briefing with:

```bash
curl -H "Authorization: Bearer $BRIEFING_ADMIN_TOKEN" \
  "http://localhost:3000/test-briefing?advisorId=YOUR_ADVISOR_ID"
```

5. Point your Resend webhook to `POST /webhook/resend`

## Security Notes

- `/test-briefing` is protected by `BRIEFING_ADMIN_TOKEN`.
- `/webhook/resend` rejects unsigned requests unless `RESEND_WEBHOOK_SECRET` is configured.
- Request bodies are size-limited and responses are served with secure default headers.
- The repository includes Dependabot and a GitHub Actions workflow to run dependency audits and builds on every push and pull request.

## Railway Deployment

1. Push this repository to GitHub.
2. Create a new Railway project from the repository.
3. Add all environment variables from `.env.example` in Railway.
4. Set the build command to:

```bash
npm run build
```

5. Set the start command to:

```bash
npm run start
```

6. After deployment, configure your Resend inbound webhook to:

```text
https://YOUR-RAILWAY-DOMAIN/webhook/resend
```

7. Confirm `PORT` is available in Railway and leave the default `3000` only for local development.
