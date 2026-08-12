# Intern1 Practices

A collection of small self-study projects built during my first frontend internship while
learning React, TypeScript and full-stack fundamentals. Each folder is a standalone app with
its own `package.json`.

## Projects

| Project | Stack | What it practises |
| --- | --- | --- |
| [`ai-chat-demo`](./ai-chat-demo) | React + Vite | Chat UI, streaming message rendering |
| [`my-form-app`](./my-form-app) | React + Vite + Ant Design | Form validation and controlled components |
| [`typewriter-demo`](./typewriter-demo) | React + Vite | Timers, effects and incremental text animation |
| [`notes-app`](./notes-app) | Express + MySQL + React | Full-stack CRUD across a real database |
| [`calorie-calculator`](./calorie-calculator) | Single-file HTML | Vanilla JS, no build step |

### `taobao-practice/`

Small drills written while working through React concepts:

| Project | Stack | What it practises |
| --- | --- | --- |
| [`counter`](./taobao-practice/counter) | React | State basics |
| [`react-query-demo`](./taobao-practice/react-query-demo) | React + TanStack Query | Server state, caching, refetching |
| [`vite-taskmanager`](./taobao-practice/vite-taskmanager) | React + Vite | Lists, derived state, task CRUD |
| [`smartshot-practice`](./taobao-practice/smartshot-practice) | React + Ant Design + TanStack Query | Routing and component testing |

## Running a project

Every project follows the same pattern:

```bash
cd <project-folder>
npm install
npm run dev     # or `npm start` for smartshot-practice
```

### notes-app

Needs a MySQL database and its own environment file:

```bash
cd notes-app/backend
cp .env.example .env    # then fill in your own DB credentials
npm install
npm run dev             # serves on port 3000
```

The frontend lives in `notes-app/frontend` and runs separately.

## Notes

`node_modules/`, build output and `.env` files are intentionally excluded — see
[`.gitignore`](./.gitignore). Credentials are read from environment variables only; nothing
sensitive is committed.
