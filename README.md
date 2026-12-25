# AlumniConnect

Full-stack alumni mentorship and career network web app built with React 19, TypeScript, Express, Prisma ORM, and Socket.io.

[![CI](https://github.com/khademulhoquedipta/AlumniConnect-Main-2/actions/workflows/ci.yml/badge.svg)](https://github.com/khademulhoquedipta/AlumniConnect-Main-2/actions/workflows/ci.yml)

## Features

- **1-on-1 mentorship booking:** Schedule sessions with alumni mentors with agendas and database transactions to prevent double-booking.
- **Job referrals:** Browse alumni-posted roles and submit referral requests.
- **Reviews and ratings:** 5-star session reviews shown on mentor profiles.
- **Real-time messaging:** Direct chat over Socket.io with typing indicators and read receipts.
- **Role-based workflows:** Separate views and permissions for `STUDENT`, `ALUMNI`, and `ADMIN` accounts.
- **Auth:** bcrypt password hashing (12 rounds) with JWT access (15m) and refresh (7d) token rotation.
- **Architecture workbench:** Built-in developer page to inspect the Prisma schema, API endpoints, and events.

## Tech stack

| Layer | Technology |
| :--- | :--- |
| Frontend | React 19, TypeScript, Tailwind CSS v4, Zustand, Motion, Lucide Icons |
| Routing | React Router DOM v7 |
| Backend | Node.js, Express 4, TypeScript |
| Database | SQLite (local dev) / PostgreSQL (production) via Prisma ORM 6 |
| Real-time | Socket.io 4 |
| Validation | Zod |
| Auth | JWT (`jsonwebtoken`), `bcryptjs`, `cookie-parser` |
| Bundler | Vite 8 |

## Local setup

Requires Node.js 18+ and npm 9+.

```bash
git clone https://github.com/khademulhoquedipta/AlumniConnect-Main-2.git
cd AlumniConnect-Main-2
npm install
cp .env.example .env
npm run setup
npm run dev
```

`npm run setup` generates the Prisma client, runs migrations, and seeds demo accounts, mentorship slots, and job listings. The app runs at `http://localhost:3000`.

## Demo accounts

All seeded accounts use the password `password123`.

| Role | Email | Name | Affiliation |
| :--- | :--- | :--- | :--- |
| Student | `alex.chen@university.edu` | Alex Chen | CS Student (1-click demo login) |
| Alumni | `asif.ahmed@google.com` | Asif Ahmed | Staff Software Engineer, Google (1-click demo login) |
| Alumni | `atikur.rahman@microsoft.com` | Atikur Rahman | Senior Product Manager, Microsoft |
| Alumni | `ridoy.khan@mit.edu` | Dr. Ridoy Khan | Associate Professor, MIT |
| Alumni | `arif.chowdhury@amazon.com` | Arif Chowdhury | Principal Engineer, AWS |
| Admin | `admin@alumniconnect.com` | Admin User | Platform Administrator |

## Scripts

| Command | Description |
| :--- | :--- |
| `npm run dev` | Start Express API and Vite dev server on port 3000 |
| `npm run build` | Build frontend bundle into `dist/` |
| `npm start` | Serve compiled SPA and API |
| `npm run lint` | Run TypeScript type check (`tsc --noEmit`) |
| `npm run db:studio` | Open Prisma Studio on port 5555 |
| `npm run db:reset` | Reset SQLite database, re-migrate, and re-seed |
| `npm run setup` | Install, migrate, and seed |

## Switching to PostgreSQL

1. Set `provider = "postgresql"` in `prisma/schema.prisma`.
2. Update `DATABASE_URL` in `.env` to your PostgreSQL connection string.
3. Run `npm run db:migrate`.

## License

MIT License. See [LICENSE](LICENSE).
