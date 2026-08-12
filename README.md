# Intern1 Practices

Practice projects written during my first frontend internship, while learning React, TypeScript
and full-stack fundamentals. Each folder is a standalone app with its own `package.json` — there
is no monorepo tooling, so you install and run whichever one you're interested in.

They're kept in one repo because they were built as a deliberate progression: from `useState`
basics, through async server state, to a layered REST API talking to a real database. Most files
carry inline comments in Chinese, written as study notes while working through each concept.

## Progression

```
counter ──────────► vite-taskmanager ──────► react-query-demo ──────► notes-app
useState,           lists + real HTTP        server state via         layered REST API
localStorage,       calls, derived state     TanStack Query           + MySQL + frontend
useEffect

typewriter-demo     my-form-app              antd-crud-table          calorie-calculator
refs + timers       dynamic nested forms     Ant Design surface        vanilla JS + LLM API
                    cascading selects        area, testing
```

## Projects

| Project | Stack | What it covers |
| --- | --- | --- |
| [`notes-app`](./notes-app) | Express 5 + MySQL + React | Full CRUD REST API in a controller/service/validator/middleware layout, with pagination, search, sorting, parameterised queries and a central error handler. Has its own [`API.md`](./notes-app/backend/API.md). |
| [`my-form-app`](./my-form-app) | React + Vite + Ant Design | The most involved frontend one: a 3-step form wizard with a dynamic `Form.List`, province→city cascading selects driven by `Form.useWatch`, and `Form.useFormInstance` to reach the parent form from a child row. |
| [`ai-chat-demo`](./ai-chat-demo) | React + Vite + Ant Design | Chat interface over a mocked async reply (`setTimeout`, echoes your message back). Practises async state — loading spinner, error banner, immutable message-list updates. |
| [`typewriter-demo`](./typewriter-demo) | React + Vite | Character-by-character text animation using `setInterval`, with the timer ID held in a `useRef` and cleared before restarting so repeat clicks can't stack timers. |
| [`calorie-calculator`](./calorie-calculator) | Single HTML file | No build step, no framework. Estimates calories by calling the Google Gemini API. You paste your own API key into the page at runtime — it's never stored or committed. |

### `taobao-practice/`

Smaller drills from earlier on:

| Project | Stack | What it covers |
| --- | --- | --- |
| [`counter`](./taobao-practice/counter) | React + Vite | `useState` with a lazy initialiser reading `localStorage`, and `useEffect` persisting on change. |
| [`vite-taskmanager`](./taobao-practice/vite-taskmanager) | React + Vite | Todo list where each add/delete also fires a real request at JSONPlaceholder — first taste of async CRUD and optimistic-ish local state. |
| [`react-query-demo`](./taobao-practice/react-query-demo) | React + TanStack Query | The same fetching problem handled by `useQuery`/mutations instead of hand-rolled `useEffect`, for contrast. |
| [`antd-crud-table`](./taobao-practice/antd-crud-table) | CRA + Ant Design + Tailwind | A player-list CRUD admin: `Table` with add-`Form`, `Modal` view, `Drawer` edit and `Popconfirm` delete, plus `Tabs` (list / card / loading views), `Spin`/`Skeleton` demos and React Testing Library setup. |

## Running them

Vite projects (everything except the two noted below):

```bash
cd <project-folder>
npm install
npm run dev          # http://localhost:5173
```

`antd-crud-table` is Create React App, so it uses `npm start` instead.

`calorie-calculator` needs no install — open the `.html` file in a browser. Bring your own
[Gemini API key](https://aistudio.google.com/apikey); it's entered in the page and never leaves
your machine.

### notes-app

Three parts: `backend/` (Express), `frontend/` (Vite + React), and `types/` shared between them.
It needs a running MySQL instance.

**1. Create the database and table.** There's no migration tool here, so run this once:

```sql
CREATE DATABASE notes_app CHARACTER SET utf8mb4;
USE notes_app;
CREATE TABLE notes (
  id         INT AUTO_INCREMENT PRIMARY KEY,
  title      VARCHAR(255) NOT NULL,
  content    TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

**2. Configure credentials.**

```bash
cd notes-app
npm install                      # mysql2 + dotenv live at this level
cd backend
cp .env.example .env             # fill in DB_HOST / DB_USER / DB_PASSWORD / DB_NAME
npm install
npm run dev                      # nodemon + tsx, serves on http://localhost:3000
```

**3. Start the frontend** in a second terminal:

```bash
cd notes-app/frontend
npm install
npm run dev
```

The frontend targets `http://localhost:3000/api/notes` directly (no proxy), so the backend has
to be up first. Endpoints are documented in [`backend/API.md`](./notes-app/backend/API.md);
`GET /api/notes` supports `page`, `limit`, `search`, `sortBy` (`id` / `title` / `created_at`)
and `order`.

## Notes

- `node_modules/`, build output and `.env` files are excluded — see [`.gitignore`](./.gitignore).
  Database credentials are read from environment variables only; nothing sensitive is committed.
- [`.npmrc`](./.npmrc) pins installs to the public npm registry so lockfiles stay portable.
- These are learning exercises, not production code. Expect rough edges: `any` in a couple of
  places, no test coverage outside `antd-crud-table`, and mocked data where a real backend
  would otherwise be needed.
