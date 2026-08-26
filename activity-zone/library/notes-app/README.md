# Notes App (Android Keep–style, MongoDB-backed)

A full-stack notes app modeled on the Android/Google Keep experience:
sticky-note grid, colors, pinning, archive, trash, search — with everything
persisted in MongoDB so nothing is lost on refresh. It's structured as a
small **modular platform**, not a one-off script, so you can bolt on more
features (Todos, Reminders, Habit tracker, etc.) later without touching the
Notes code.

```
notes-app/
├── backend/                 Express + MongoDB API
│   ├── server.js            App entry — mounts each feature's routes
│   ├── config/db.js         MongoDB connection
│   ├── models/Note.js       Note schema
│   ├── controllers/         Business logic per feature
│   ├── routes/               HTTP routes per feature
│   └── .env.example
└── frontend/                 React (Vite) UI
    └── src/
        ├── api/notesApi.js   All network calls for Notes
        ├── components/        NoteCard, NoteGrid, Composer, Sidebar...
        └── App.jsx            Shell that switches between feature "views"
```

## 1. Set up MongoDB

Pick one:

**Option A — MongoDB Atlas (free, cloud, easiest)**

1. Create a free cluster at https://www.mongodb.com/cloud/atlas
2. Create a database user and allow your IP (or 0.0.0.0/0 for testing)
3. Copy the connection string, e.g.
   `mongodb+srv://user:pass@cluster0.xxxxx.mongodb.net/notesapp`

**Option B — Local MongoDB**

```bash
# macOS
brew install mongodb-community && brew services start mongodb-community
# then use: mongodb://127.0.0.1:27017/notesapp
```

## 2. Run the backend

```bash
cd backend
npm install
cp .env.example .env
# edit .env and paste your MONGODB_URI
npm run dev        # starts on http://localhost:5000
```

Check it worked: open http://localhost:5000/api/health → `{"status":"ok"}`

## 3. Run the frontend

```bash
cd frontend
npm install
npm run dev         # starts on http://localhost:5173
```

Open http://localhost:5173 — the Vite dev server proxies `/api/*` calls to
the backend automatically (see `vite.config.js`), so no CORS setup needed
during development.

## How notes are saved

Every action in the UI — creating a note, editing title/body, changing
color, pinning, archiving, moving to trash, restoring, permanent delete —
calls the REST API in `src/api/notesApi.js`, which hits the Express routes
in `backend/routes/notes.js`, which read/write the `Note` model via
Mongoose. Nothing is stored in browser memory only; a page refresh always
reloads from MongoDB.

REST endpoints (`/api/notes`):

| Method | Path             | Purpose                                    |
| ------ | ---------------- | ------------------------------------------ |
| GET    | `/`              | List notes (`?search=&archived=&trashed=`) |
| GET    | `/:id`           | Get one note                               |
| POST   | `/`              | Create a note                              |
| PUT    | `/:id`           | Update fields (title, color, isPinned…)    |
| DELETE | `/:id`           | Soft delete (moves to trash)               |
| DELETE | `/:id?hard=true` | Permanently delete                         |

## Adding a new feature (e.g. Todos)

The app is deliberately split so a new feature is additive, not invasive:

1. **Backend**: add `backend/models/Todo.js`, `backend/controllers/todosController.js`,
   `backend/routes/todos.js`, then one line in `server.js`:
   ```js
   app.use("/api/todos", require("./routes/todos"));
   ```
2. **Frontend**: add `src/api/todosApi.js` (same fetch pattern as `notesApi.js`),
   build a `TodosView` component, then:
   - add an entry to `NAV_ITEMS` in `src/components/Sidebar.jsx`
   - add a case for it in the view switch in `src/App.jsx`

Notes code never has to change. This is how you'd grow this into a single
combined productivity app (Notes + Todos + Reminders) sharing one database,
one auth layer, and one UI shell.

## Notes on production hardening (not included, for a demo app)

- **Auth**: `userId` already exists on the Note model, defaulted to a
  placeholder. Wire up real auth (JWT / OAuth) and set it per request to
  support multiple users.
- **Validation**: add request validation (e.g. `zod` or `express-validator`)
  on the backend before trusting `req.body`.
- **Rate limiting / helmet**: add `helmet` and a rate limiter before
  exposing this publicly.
- **Env secrets**: never commit `.env` — only `.env.example` is checked in.
