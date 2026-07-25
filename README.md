# Inventario Pymes

Production-ready inventory management platform for SMEs.

## Tech Stack

- **Frontend**: Next.js 15 (App Router), TypeScript, Tailwind CSS, shadcn/ui
- **Backend**: NestJS 11, Prisma 6, PostgreSQL 16
- **Monorepo**: Turborepo + pnpm workspaces
- **Infra**: Docker Compose (PostgreSQL, Redis, MinIO)

## Prerequisites

- Node.js ≥ 22
- pnpm ≥ 9
- Docker & Docker Compose
- Git

## Quick Start

```bash
# 1. Clone and install
git clone <repo-url> inventario-pymes
cd inventario-pymes
pnpm install

# 2. Start infrastructure
docker compose up -d

# 3. Setup environment
cp .env.example apps/api/.env
cp .env.example apps/web/.env.local

# 4. Generate Prisma client & run migration
cd apps/api
pnpm prisma:generate
pnpm prisma:migrate
pnpm prisma:seed
cd ../..

# 5. Start development
pnpm dev
```

- Frontend: http://localhost:3000
- API: http://localhost:3001
- Swagger: http://localhost:3001/docs
- MinIO Console: http://localhost:9001

## Project Structure

```
inventario-pymes/
├── apps/
│   ├── api/           # NestJS 11 backend
│   └── web/           # Next.js 15 frontend
├── packages/
│   └── shared/        # Shared enums, types, constants
├── docker-compose.yml
├── turbo.json
├── pnpm-workspace.yaml
└── package.json
```

## Development Commands

| Command      | Description                |
| ------------ | -------------------------- |
| `pnpm dev`   | Start all apps in dev mode |
| `pnpm build` | Build all packages         |
| `pnpm lint`  | Lint all packages          |
| `pnpm test`  | Run all tests              |
| `pnpm clean` | Clean build artifacts      |

## Docker Commands

```bash
# Start all services
docker compose up -d

# View logs
docker compose logs -f postgres

# Stop all services
docker compose down

# Reset database (destroys data)
docker compose down -v
```

## Environment Variables

See `.env.example` for all required variables. Key ones:

| Variable             | Description                  | Default                                                          |
| -------------------- | ---------------------------- | ---------------------------------------------------------------- |
| `DATABASE_URL`       | PostgreSQL connection string | `postgresql://postgres:postgres@localhost:5432/inventario_pymes` |
| `JWT_SECRET`         | JWT signing secret           | Required                                                         |
| `JWT_REFRESH_SECRET` | Refresh token secret         | Required                                                         |
| `R2_ENDPOINT`        | S3-compatible endpoint       | `http://localhost:9000`                                          |
| `REDIS_URL`          | Redis connection             | `redis://localhost:6379`                                         |

## Architecture

- **Controller → Service → Repository (Prisma)** pattern for all modules
- **Soft delete** via Prisma middleware (auto-filters deleted records)
- **JWT auth** with refresh token rotation
- **RBAC** via permission string arrays on roles
- **Shared package** for enums, types, and constants (frontend + backend)

## Contributing

1. Create a feature branch from `main`
2. Follow [Conventional Commits](https://www.conventionalcommits.org/) for all commits
3. Ensure `pnpm lint` and `pnpm build` pass before submitting PR
4. Keep PRs focused — one feature per PR
