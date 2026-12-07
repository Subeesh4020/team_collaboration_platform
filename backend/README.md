# Server

Node.js + Express 5 + TypeScript + MongoDB (Mongoose), organised by **feature module**
with a **router -> controller -> service -> repository** pattern.

## Quick start

```bash
cp .env.example .env        # then set JWT_SECRET
docker compose up -d        # local MongoDB
npm install
npm run dev                 # http://localhost:4000/health
npm test
```

## Structure

```
src/
  server.ts            starts the process (DB connect, listen, graceful shutdown)
  app.ts               builds the Express app (middleware order lives here)
  routes.ts            composition root: creates modules, mounts them under prefixes
  config/              validated environment (fails fast on bad config)
  infrastructure/      external systems (MongoDB; later Redis, queues, S3...)
  shared/              code used by 2+ modules: middleware, errors, security, types
  modules/
    auth/              register, login (depends on users and session)
    session/           builds the Session the frontend expects; GET /session
    workspace/         the current workspace (single-workspace placeholder for now)
    users/             profile, admin user management
      user.routes.ts       URL + middleware wiring only
      user.schema.ts       Zod validation for body/query/params
      user.controller.ts   HTTP in/out only
      user.service.ts      business rules (no Express, no Mongoose)
      user.repository.ts   the only file family that touches MongoDB
      user.model.ts        Mongoose schema
      user.types.ts        domain types
      index.ts             public API + module wiring
```

## Request flow

```
route -> authenticate/authorize -> validate (Zod) -> controller -> service -> repository -> MongoDB
```

Errors: throw an `AppError` subclass anywhere; `errorHandler` turns it into JSON.
Success responses are the bare JSON body (no wrapper). Errors are `{ code, message, details? }`,
which is what the frontend's `ApiError` expects.

## Endpoints (prefix /api)

| Method | Path | Access |
|---|---|---|
| POST | /auth/register | public |
| POST | /auth/login | public |
| GET | /session | logged in (returns `{ user, workspace, accessToken }`) |
| GET | /users/me | logged in |
| GET | /users | owner or admin |
| GET | /users/:id | logged in |
| PATCH | /users/:id | self, owner or admin |
| DELETE | /users/:id | owner or admin |

## Team rules

1. Controllers never touch Mongoose. Services never touch `req`/`res`.
2. Only repositories import models.
3. A module imports another module only through its `index.ts`.
4. Code used by two or more modules moves to `shared/`.
5. Validate every input with a Zod schema; never trust `req.body` directly.
6. Never return password hashes (the repository's domain `User` type has none).

## Add a new module (e.g. posts)

1. Copy the `users` folder shape: `post.model/repository/service/controller/routes/schema/types` + `index.ts`.
2. In `index.ts` export `createPostsModule()`.
3. Add `router.use('/posts', posts.router)` in `src/routes.ts`.
4. Write a service test with an in-memory repository (see `user.service.test.ts`).

## Production notes

`npm run build` then `node dist/server.js`; supply env vars from your platform
(the `.env` file is for local dev only). A Dockerfile is included.

## Not included yet (good next steps)

Refresh tokens, email verification, password reset, integration tests with
`mongodb-memory-server`, ESLint/Prettier, CI, OpenAPI docs, Redis/BullMQ.
