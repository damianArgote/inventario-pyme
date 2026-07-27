# ─── Build stage ───
FROM node:22-alpine AS builder

RUN corepack enable && corepack prepare pnpm@9.15.4 --activate

WORKDIR /app

# Copy root workspace files
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml turbo.json ./

# Copy package.json for each workspace
COPY apps/api/package.json ./apps/api/
COPY packages/shared/package.json ./packages/shared/

# Install all dependencies
RUN pnpm install --frozen-lockfile

# Copy source code
COPY apps/api/ ./apps/api/
COPY packages/shared/ ./packages/shared/

# Generate Prisma client
RUN cd apps/api && pnpm exec prisma generate

# Build
RUN pnpm --filter @inventario-pymes/api build

# ─── Production stage ───
FROM node:22-alpine AS runner

RUN corepack enable && corepack prepare pnpm@9.15.4 --activate

WORKDIR /app

# Copy root workspace files (needed for pnpm install)
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY apps/api/package.json ./apps/api/
COPY packages/shared/package.json ./packages/shared/

# Copy built files and generated Prisma client
COPY --from=builder /app/apps/api/dist ./apps/api/dist
COPY --from=builder /app/apps/api/prisma ./apps/api/prisma

# Install production dependencies only (ignore prepare scripts like husky)
RUN pnpm install --prod --frozen-lockfile --ignore-scripts

# Install prisma CLI globally for migrations
RUN npm install -g prisma@6.8.2

# Re-generate Prisma client in production (needs prisma binary in node_modules)
RUN cd apps/api && prisma generate

EXPOSE 3001

CMD ["sh", "-c", "cd apps/api && prisma migrate deploy && cd /app && node apps/api/dist/main.js"]
