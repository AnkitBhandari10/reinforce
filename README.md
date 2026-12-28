# Reinforce

A daily planner that ranks your tasks by deadline and importance, then fits them into the time you have.

**[Try the live demo](https://reinforce-a493.onrender.com)** (it runs on a free server, so the first load can take about a minute)

![The Today page, showing four tasks that fill 3 h 45 min of a 4 h day](docs/screenshot.png)

## Why I built it

A to-do list tells you everything you have to do, but not what you can finish today. Reinforce picks a realistic set of tasks for the day and puts them in order.

## How it plans your day

1. **Score each task.** Important tasks and close deadlines score higher:

   ```
   score = 2 × importance + 10 ÷ days left + times missed (up to 3)
   ```

2. **Add what's urgent.** Anything due by tomorrow always goes in.
3. **Fill the time left.** Other tasks are added from the highest score down, as long as they fit in the 4-hour limit.

For example, a 90-minute task that doesn't fit is skipped, but a shorter one below it can still get in.

The logic is in [`plan_builder.rb`](app/services/plan_builder.rb).

## Built with

| Part | Tools |
|---|---|
| Backend | Ruby on Rails 8 (API mode), PostgreSQL |
| Frontend | React, TypeScript, Vite |
| Tests | Minitest, Vitest |
| Hosting | Docker, Render, Neon |

In development, Rails and React run as two servers. In production, Docker builds the React app and Rails serves it, so there is only one app to host.

GitHub Actions runs the Rails tests, style checks and security scans on every push.

## Run it locally

You need Ruby 3.4, Node 22 and PostgreSQL. The app expects PostgreSQL on port 5433, which you can change in `config/database.yml`.

Start the backend:

```bash
bundle install
bin/rails db:prepare
bin/rails server
```

In a second terminal, start the frontend:

```bash
cd frontend
npm install
npm run dev
```

Then open http://localhost:5173. The first setup adds a demo user with sample tasks.

## Run the tests

```bash
bin/rails test
cd frontend && npm test
```

## API

| Method | Path | What it does |
|---|---|---|
| `GET` | `/users/:user_id/plan` | Get today's plan, in order |
| `GET` | `/users/:user_id/tasks` | List all tasks |
| `POST` | `/users/:user_id/tasks` | Add a task |
| `PATCH` | `/users/:user_id/tasks/:id` | Update a task or mark it done |
| `DELETE` | `/users/:user_id/tasks/:id` | Delete a task |
| `POST` | `/users` | Create a user |

Invalid data returns a `422` with a message for each field, which the form shows next to the right input.

## What's next

- [ ] A nightly job that records missed tasks and lightens the next day after a bad one
- [ ] Login, so each person has a private plan (the demo is shared, so please don't add personal details)
- [ ] A Chrome extension that shows the plan inside Google Calendar
