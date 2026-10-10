# SkillConnect Frontend

React + Vite frontend for the existing SkillConnect backend (Express, Oracle DB, JWT).
**No backend file is included or modified.**

## Run

Terminal 1 (your existing backend, unchanged):

    cd backend
    node server.js          # http://localhost:5000

Terminal 2 (this frontend):

    cd frontend
    npm install
    npm run dev             # http://localhost:5173

Production build: `npm run build`, then `npm run preview` (http://localhost:4173).

## Backend URL and CORS

The backend (`server.js`) listens on `http://localhost:5000` and does not enable CORS.
To avoid changing it, the frontend calls `/api/...` on its own origin and Vite proxies
those requests to the backend (`vite.config.js`). Configure in `.env`:

| Variable            | Default                 | Purpose                                   |
|---------------------|-------------------------|-------------------------------------------|
| VITE_API_BASE_URL   | /api                    | Base path for every API call              |
| VITE_BACKEND_URL    | http://localhost:5000   | Proxy target used by the Vite server      |
| VITE_CURRENCY       | USD                     | Currency code used to display budgets     |

Restart `npm run dev` after editing `.env`.

## Notes on the backend

* Roles: the register form sends `CLIENT` or `FREELANCER` (backend default is `FREELANCER`).
  If your `users.role` column uses a different client value, edit `src/utils/constants.js`.
* The backend has no search/filter/pagination parameters, no edit/delete endpoints and no
  "my applications" endpoint, so there is no UI for those. Search, filter, sort and paging on
  the Projects page run on the list returned by `GET /api/projects`.
