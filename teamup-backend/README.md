# TeamUp Backend API

Production-ready REST API for the **TeamUp** platform built with Node.js, Express, TypeScript, Prisma ORM, PostgreSQL (Neon), and Zod.

## Setup & Local Development

1. Install dependencies:
   ```bash
   npm install
   ```
2. Configure `.env` (see `.env.example`):
   - `PORT=5000`
   - `DATABASE_URL=...`
   - `JWT_SECRET=...`
   - `FRONTEND_URL=http://localhost:5173`
3. Push schema & seed database:
   ```bash
   npx prisma db push
   npx prisma db seed
   ```
4. Start dev server:
   ```bash
   npm run dev
   ```

## Render.com Deployment

- **Build Command:** `npm install && npm run build`
- **Start Command:** `npm start`
- **Environment Variables:** `DATABASE_URL`, `JWT_SECRET`, `FRONTEND_URL` (e.g. `https://teamup.vercel.app,http://localhost:5173`), `NODE_ENV=production`

## RTK Query Integration Summary (`createApi`)

Base URL: `${VITE_API_URL}/api` with `Authorization: Bearer <token>` header from `localStorage`.

### Auth (`/api/auth`)
- `POST /auth/register` -> Body `{ fullName, email, password }` -> `{ token, user }`
- `POST /auth/login` -> Body `{ email, password }` -> `{ token, user }`
- `GET /auth/me` -> `{ user }`
- `POST /auth/forgot-password` -> Body `{ email }` -> `{ message, demoCode? }`
- `POST /auth/reset-password` -> Body `{ email, code, newPassword }` -> `{ message }`

### Users (`/api/users`)
- `GET /users?search=&skill=&university=&experience=` -> `{ users: User[] }`
- `GET /users/:id` -> `{ user: User }`
- `PUT /users/profile` -> Body `{ fullName, university, major, about, avatar?, phone?, githubUrl?, linkedinUrl?, skills, interests, experience }` -> `{ user: User }`

### Projects (`/api/projects`)
- `GET /projects?search=&category=&skill=&experience=&sort=newest|match` -> `{ projects: Project[] }`
- `GET /projects/:id` -> `{ project: Project, owner: User, members: User[] }`
- `POST /projects` -> Body `{ title, description, goal, category, requiredSkills, teamSize, experienceLevel, deadline? }` -> `{ project: Project }`
- `PUT /projects/:id` -> Body `{ title, description, goal, category, requiredSkills, teamSize, experienceLevel, deadline? }` -> `{ project: Project }`
- `PATCH /projects/:id/status` -> Body `{ status: 'Open' | 'In Progress' | 'Completed' }` -> `{ project: Project }`
- `DELETE /projects/:id` -> `{ message, id }`

### Team Requests (`/api/requests` & `/api/projects/:id/requests`)
- `POST /projects/:id/requests` -> Body `{ whyJoin, contribution }` -> `{ request: TeamRequest }`
- `GET /requests/received` -> `{ requests: Array<TeamRequest & { applicant: User; project: Project }> }`
- `GET /requests/sent` -> `{ requests: Array<TeamRequest & { project: Project; owner: User }> }`
- `PATCH /requests/:id/status` -> Body `{ status: 'Accepted' | 'Rejected' }` -> `{ request: TeamRequest, project: Project }`
- `DELETE /requests/:id` -> `{ message, id }`

### Admin (`/api/admin`)
- `GET /admin/stats` -> `{ totalUsers, activeUsers, totalProjects, pendingRequests }`
- `GET /admin/users?search=` -> `{ users: User[] }`
- `PATCH /admin/users/:id/toggle-status` -> `{ user: User }`
- `DELETE /admin/users/:id` -> `{ message, id }`
- `GET /admin/projects?search=` -> `{ projects: Project[] }`
- `PATCH /admin/projects/:id/status` -> Body `{ status }` -> `{ project: Project }`
- `DELETE /admin/projects/:id` -> `{ message, id }`
