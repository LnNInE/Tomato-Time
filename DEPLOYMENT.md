# Tomato Time Deployment Guide

This document describes how to run Tomato Time locally and how to deploy the application with Docker Compose.

## Prerequisites

- Node.js 20 or later
- npm 10 or later
- PostgreSQL 16 or Docker Desktop
- OpenSSL for generating application secrets

## Environment variables

Copy the example file before the first start:

```bash
cp .env.example .env
```

Configure the following values in `.env`:

```dotenv
DATABASE_URL=postgresql://postgres:tomato_time_dev@localhost:5432/tomato_time
POSTGRES_PASSWORD=tomato_time_dev
BETTER_AUTH_SECRET=replace-with-a-random-secret
BETTER_AUTH_URL=http://localhost:3000
NEXT_SERVER_ACTIONS_ENCRYPTION_KEY=replace-with-64-hex-chars
```

Generate secure values instead of using the placeholders:

```bash
openssl rand -base64 32
openssl rand -hex 32
```

Do not commit `.env` or production secrets.

## Local development

### 1. Start PostgreSQL

If PostgreSQL is not already available locally, start only the database service:

```bash
docker compose up -d postgres
docker compose ps
```

The database listens on `127.0.0.1:5432` and uses the database name `tomato_time`.

### 2. Install dependencies and initialize Prisma

```bash
npm install
npx prisma generate
npx prisma db push
npx prisma db seed
```

Run `prisma db seed` only when initial or demonstration data is needed. Back up an existing database before running schema synchronization.

### 3. Start the development server

```bash
npm run dev
```

Open <http://localhost:3000>. Stop the server with `Ctrl+C`.

## Local validation

Run these checks before deployment:

```bash
npx prisma validate
npm run lint
npm run build
```

The production build uses Webpack as configured in `package.json`.

## Production deployment with Docker Compose

The Compose stack contains PostgreSQL, the Next.js application, and Nginx.

### 1. Configure production environment variables

Set strong values for `POSTGRES_PASSWORD`, `BETTER_AUTH_SECRET`, and `NEXT_SERVER_ACTIONS_ENCRYPTION_KEY`. Set `BETTER_AUTH_URL` to the public HTTPS URL, for example:

```dotenv
BETTER_AUTH_URL=https://tomato.example.com
```

### 2. Build the application image

```bash
docker build -t tomato-time-app:latest .
```

### 3. Start the stack

```bash
docker compose up -d
docker compose ps
```

Nginx exposes the application on port `80`. The application and database ports are bound to localhost by default.

### 4. Inspect logs

```bash
docker compose logs -f app
docker compose logs -f postgres
docker compose logs -f nginx
```

## Updating a deployment

```bash
docker build -t tomato-time-app:latest .
docker compose up -d --force-recreate app
docker compose ps
```

Review application logs after every update. If the Prisma schema changed, back up the database and confirm the schema update strategy before restarting production.

## Backup and restore

Create a PostgreSQL backup:

```bash
docker compose exec -T postgres pg_dump -U postgres -d tomato_time > tomato_time_backup.sql
```

Restore a backup into an empty database:

```bash
docker compose exec -T postgres psql -U postgres -d tomato_time < tomato_time_backup.sql
```

Store backups outside the Docker volume and test the restore process regularly.

## Troubleshooting

### Database connection failed

- Confirm PostgreSQL is running with `docker compose ps`.
- Confirm `DATABASE_URL` uses `localhost` for host-based development and `postgres` inside the Compose network.
- Confirm the password matches `POSTGRES_PASSWORD`.

### Prisma client is missing or outdated

```bash
npx prisma generate
npx prisma validate
```

### Port already in use

Check whether another process is using ports `3000`, `5432`, or `80`, then stop that process or change the relevant port mapping.

### Authentication callback or session errors

- Confirm `BETTER_AUTH_URL` exactly matches the browser-facing origin.
- Confirm `BETTER_AUTH_SECRET` is set and remains unchanged between restarts.
- When using a reverse proxy, use the public HTTPS URL in production.

## Deployment checklist

- Environment variables contain no placeholders.
- Database backup exists before schema changes.
- `npx prisma validate`, `npm run lint`, and `npm run build` pass.
- The home page and authentication flow work through the public URL.
- Application, PostgreSQL, and Nginx logs contain no startup errors.
- Production secrets and database ports are not publicly exposed.
