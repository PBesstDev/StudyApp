# Study App

This is a Computer Science Capstone project illustrating my capacity as a Software Engineer.
This app is a flashcard study app, which builds on the fairly new and fascinating concept of vector databases. It retains all of the basic concepts one would expect from such an app, such as the ability to create cards, upload or download whole subjects (CSV, JSON, JSONL), search across every subject, and study with draggable flip cards: the user can swipe one way to keep a card, or the other to discard it.
On the backend, all data will be sorted into vector space(s), which should drastically increase the speed with which data can be returned to the end user.

- **Frontend:** React + Vite (`K:\study-app`)
- **Backend:** Node.js + Express (`K:\study-app\server`)
- **Database:** PostgreSQL. Each subject is its own table; accounts live in the `users` table.

## Packages and libraries

### Frontend

| Package | Purpose |
| --- | --- |
| `react`, `react-dom` | UI components and rendering |
| `react-draggable` | Draggable study cards (keep / discard swipes) |
| `vite` | Dev server, `/api` proxy and production build |
| `@vitejs/plugin-react` | React support for Vite (Fast Refresh / HMR) |
| `eslint` | Linting (from the Vite template) |

### Backend

| Package | Purpose |
| --- | --- |
| `express` | Web server and API routes (`/api/users`, `/api/databases`, `/api/saveload`) |
| `pg` | PostgreSQL client and connection pool (`server/db.js`) |
| `bcrypt` | Password hashing (12 salt rounds) |
| `express-session` | Login sessions; `requireLogin` and `protectTables` middleware rely on it |
| `dotenv` | Loads database credentials and `SESSION_SECRET` from `server/.env` |

### Requirements

- Node.js 18 or newer (the server uses the built-in `fetch` and `performance`)
- PostgreSQL 14 or newer

## Installation

1. **Install dependencies.**

   ```bash
   cd K:\study-app
   npm install

   cd server
   npm install
   ```

2. **Create the database** in PostgreSQL (psql or pgAdmin):

   ```sql
   CREATE DATABASE study_app;

   \c study_app

   CREATE TABLE users (
     id SERIAL PRIMARY KEY,
     user_name TEXT UNIQUE NOT NULL,
     pass_word TEXT NOT NULL,          -- bcrypt hash, never plain text
     is_admin BOOLEAN DEFAULT false
   );
   ```

   Subject tables are created automatically when you add a card or upload a subject file.

3. **Create `server/.env`** (and make sure `.env` is listed in `.gitignore`):

   ```env
   PGHOST=localhost
   PGPORT=5432
   PGDATABASE=study_app
   PGUSER=postgres
   PGPASSWORD=your_postgres_password
   SESSION_SECRET=a_long_random_string
   ```

   Generate a session secret with:

   ```bash
   node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
   ```

4. **Make an admin account (optional).** Register through the app, then run:

   ```sql
   UPDATE users SET is_admin = true WHERE user_name = 'your_name';
   ```

   Only admins can edit or delete the protected tables listed in `server/utils/protectTables.js`.

## Launching

Run the backend and frontend in two separate terminals.

**Terminal 1: API server**

```bash
cd K:\study-app\server
node --watch index.js      # use your server entry file; --watch restarts on changes
```

**Terminal 2: React app**

```bash
cd K:\study-app
npm run dev
```

Open <http://localhost:5173>. Vite proxies every `/api` request to the Express server, so the browser only ever talks to port 5173.

**Production build**

```bash
npm run build      # output goes to dist/
npm run preview    # serves the build locally to check it
```

## Importing flashcards

Use the **Save/Load** tab to upload `.csv`, `.json` or `.jsonl` files.

- Each card needs `keyword` and `notes`, or `question` and `answer`.
- Optional fields: `topic` and `level`.
- If cards have a `subject` field, each subject goes into its own table (`Computer Science` becomes `computer_science`). Otherwise the file name is used as the table name.

## Troubleshooting

- **401 errors after restarting the server:** sessions are kept in memory, so log out and back in.
- **`duplicate key value violates unique constraint "users_pkey"`:** the id counter is behind after a bulk import. Fix it with:
  ```sql
  SELECT setval(pg_get_serial_sequence('users', 'id'), (SELECT MAX(id) FROM users));
  ```
- **Subject names:** letters, numbers and `_` only; Postgres stores them in lowercase.
