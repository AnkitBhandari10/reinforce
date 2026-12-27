# Reinforce

An adaptive daily planner. You add tasks, and Reinforce builds a realistic plan for the day. When you miss things, it adjusts the next day instead of letting them pile up.

This is a portfolio project. It should be small, well tested, and something its owner can explain line by line.

## Stack

- **Backend:** Ruby 3.4, Rails 8.1 (API mode), PostgreSQL
- **Frontend:** React and TypeScript, built with Vite, in `frontend/`
- **Tests:** Minitest
- **Style:** RuboCop (Rails Omakase)

Reinforce is a web app. Do not build an iPhone or Apple Watch app.

## Commands

| Task | Command |
|---|---|
| Start Rails (port 3000) | `bin/rails server` |
| Run Rails tests | `bin/rails test` |
| Fix Ruby style | `bin/rubocop -a` |
| Start the frontend (port 5173) | `cd frontend && npm run dev` |
| Check the frontend | `cd frontend && npm run build` |

Local PostgreSQL runs on port **5433**, not 5432. It is set in `config/database.yml`. Do not change it.

## API

| Method | Path | What it does |
|---|---|---|
| POST | `/users` | Create a user: `{ "user": { "email": "..." } }` |
| GET | `/users/:id` | Show a user |
| GET | `/users/:user_id/tasks` | List all tasks, soonest due first |
| POST | `/users/:user_id/tasks` | Create a task: `{ "task": { ... } }` |
| PATCH | `/users/:user_id/tasks/:id` | Update a task, for example `{ "task": { "status": "done" } }` |
| DELETE | `/users/:user_id/tasks/:id` | Delete a task |
| GET | `/users/:user_id/plan` | Today's plan: an array of tasks, in order |

- Task fields: `id`, `title`, `minutes` (can be null), `importance` (1 to 5), `due_date` (YYYY-MM-DD), `times_missed`, `status` (`pending` or `done`), `goal_id`, `event_id`.
- `title`, `importance` and `due_date` are required.
- Invalid data returns 422 with `{ "errors": { "field": ["message"] } }`. A missing record returns 404 with `{ "error": "Not found" }`.
- There is no login yet. Use demo data only.

## How planning works

The logic is in `app/services/plan_builder.rb`.

1. Score each pending task: `2 * importance + 10.0 / days left (at least 1) + times missed (at most 3)`.
2. Tasks due by tomorrow always go in, even over the limit.
3. Other tasks are added in score order, if they fit in the time left.
4. The limit is free minutes times the completion rate, kept between 60% and 100%.
5. Tasks missed 3 or more times are flagged for review.

## Who does what

**The owner writes these. Do not edit them unless asked:**
- `app/services/`
- `app/jobs/`
- `app/models/`
- `db/`, including migrations and the schema

**Claude can write these when asked:**
- Everything in `frontend/`
- Setup and configuration
- Repetitive code that follows an existing pattern
- README drafts

If a task needs a change to the owner's files, stop and explain the change instead of making it.

## Rules

- Build only what was asked for. Suggest extras in one line, but do not add them.
- Ask before adding a gem or npm package, deleting a file, or changing `config/`.
- Do not run migrations or any `db:` command. Every worktree shares the same local databases.
- Never commit secrets, such as `config/master.key` or `.env` files.
- Never push. The owner reviews and pushes.
- In the README and other docs, describe only features that work today.

## Commits

- Keep commits small, with a clear message that starts with a verb, such as "Add task form".
- Do not add a `Co-Authored-By` line, a "Generated with" line, or any other AI attribution to commits or pull requests.
- Before committing backend changes, run `bin/rails test` and `bin/rubocop`.
- Before committing frontend changes, run `npm run build` in `frontend/`.

## How to explain things

- The owner is comfortable with git, React and SQL, but new to Ruby and Rails.
- Use plain language, and give the reason for each step.
- When the owner is writing code, give the full answer with an explanation, not only a hint.
- When showing code to paste, name the file and say exactly where it goes.
- After finishing a task, list the files that changed and explain anything the owner might be asked about in an interview.

## Rails conventions

- Keep controllers thin. Put logic in models or service objects.
- Load records through their user, such as `@user.tasks.find(id)`, never `Task.find(id)`.
- Avoid N+1 queries. Use `includes` when showing related records.
- Slow or scheduled work belongs in an Active Job, with retries.
- Every new behaviour needs a test.
- Use `Date.current` and `Time.current`, not `Date.today` or `Time.now`, so the app's time zone is respected.

## Frontend conventions

- Use function components and TypeScript types. Avoid `any`.
- Put all API calls in one file, `frontend/src/api.ts`.
- In development, use Vite's proxy to send `/users` requests to `http://localhost:3000`. Do not add CORS settings to Rails.
- Every screen needs loading, empty and error states.
- Use labels on form fields, and make everything usable by keyboard.

## Not built yet

Do not start any of these without being asked: login, the Chrome extension for Google Calendar, the Health, Focus and Goals rings, and the AI summary.

## Lessons learned

When the owner corrects something that will come up again, suggest one short line to add here. Add it only after they agree.

- Rails only notices new folders inside `app/` when the server restarts.
- Check that a file being edited is in the right folder. Copies under `.claude/worktrees/` are separate from the main project.
