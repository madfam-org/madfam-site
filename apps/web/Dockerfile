# Base stage for dependencies
FROM node:22-alpine AS base
RUN apk add --no-cache libc6-compat
RUN corepack enable && corepack prepare pnpm@9.15.0 --activate
WORKDIR /app

# Dependencies stage
FROM base AS deps
# Copy root package files
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml .npmrc ./
# Copy package.json files preserving directory structure
COPY apps/web/package.json ./apps/web/
COPY apps/cms/package.json ./apps/cms/
COPY packages/analytics/package.json ./packages/analytics/
COPY packages/core/package.json ./packages/core/
COPY packages/email/package.json ./packages/email/
COPY packages/i18n/package.json ./packages/i18n/
COPY packages/ui/package.json ./packages/ui/
# Install dependencies
RUN pnpm install --frozen-lockfile

# Builder stage
FROM base AS builder
WORKDIR /app
# Copy installed dependencies from deps stage
COPY --from=deps /app/ ./
# Copy source code on top
COPY . .
# Generate Prisma client
RUN cd apps/web && npx prisma generate || echo "Prisma generation skipped"
# Build-time env vars required by Janua auth (NEXT_PUBLIC_* are baked at build time)
ARG NEXT_PUBLIC_JANUA_URL=https://auth.madfam.io
ENV NEXT_PUBLIC_JANUA_URL=${NEXT_PUBLIC_JANUA_URL}
# Analytics is also NEXT_PUBLIC_*, so it must be present at build time — setting
# it in the runtime Secret or Deployment env does nothing (Next inlines it).
# Empty by default: no Plausible tag until plausible.madfam.io exists (O49;
# see the build-args note in deploy-web.yml).
ARG NEXT_PUBLIC_PLAUSIBLE_DOMAIN=
ENV NEXT_PUBLIC_PLAUSIBLE_DOMAIN=${NEXT_PUBLIC_PLAUSIBLE_DOMAIN}
ARG NEXT_PUBLIC_PLAUSIBLE_HOST=https://plausible.madfam.io
ENV NEXT_PUBLIC_PLAUSIBLE_HOST=${NEXT_PUBLIC_PLAUSIBLE_HOST}
# This Dockerfile builds the production image only (Dockerfile.dev is the dev
# one). Without it lib/environment.ts falls back to 'development' and
# /api/feature-flags reported prod as development (finding S1-022).
ARG NEXT_PUBLIC_ENV=production
ENV NEXT_PUBLIC_ENV=${NEXT_PUBLIC_ENV}
# Build the web app
RUN pnpm turbo build --filter=@madfam-site/web

# Migrations: the pinned Prisma CLI (from the lockfile install) + the migrations.
# The Next standalone output carries neither, so before this the image could not
# create a table. k8s/production/madfam-web-migrate-job.yaml runs migrate.mjs
# from the runner image, which copies /app/migrate from here.
FROM deps AS migrate-files
RUN set -eu; \
    cli="$(dirname "$(readlink -f apps/web/node_modules/prisma)")"; \
    engines="$(dirname "$(dirname "$(readlink -f "$cli/@prisma/engines")")")"; \
    mkdir -p /migrate/node_modules; \
    cp -RL "$cli/." "$engines/." /migrate/node_modules/
COPY apps/web/prisma/schema.prisma apps/web/prisma/migrate.mjs /migrate/
COPY apps/web/prisma/migrations /migrate/migrations

# Same base as the runner, and no network at run time: the build fails here if
# the CLI or its engine cannot run on it. CI runs this target on a real Postgres.
FROM node:22-alpine AS migrator
COPY --from=migrate-files /migrate /app/migrate
RUN CHECKPOINT_DISABLE=1 node /app/migrate/node_modules/prisma/build/index.js migrate diff \
    --from-empty --to-schema-datamodel /app/migrate/schema.prisma --script > /dev/null
USER node
CMD ["node", "/app/migrate/migrate.mjs"]

# Runner stage
FROM node:22-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1

# Create non-root user
RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 nextjs

# Copy necessary files
COPY --from=builder /app/apps/web/public ./apps/web/public
COPY --from=builder /app/apps/web/.next/standalone ./
COPY --from=builder /app/apps/web/.next/static ./apps/web/.next/static
COPY --from=migrator /app/migrate ./migrate

USER nextjs

EXPOSE 3000
ENV PORT=3000
ENV HOSTNAME="0.0.0.0"
ARG NEXT_PUBLIC_ENV=production
ENV NEXT_PUBLIC_ENV=${NEXT_PUBLIC_ENV}

# Deploy proof (findings S1-008/S1-011): the commit and build time are baked in
# last so the layers above stay cacheable. /api/version serves them and the
# Deploy Web `verify` job polls it until production answers the merged SHA.
ARG GIT_SHA=unknown
ARG BUILD_TIME=unknown
ENV GIT_SHA=${GIT_SHA}
ENV BUILD_TIME=${BUILD_TIME}
LABEL org.opencontainers.image.source="https://github.com/madfam-org/madfam-site" \
      org.opencontainers.image.revision="${GIT_SHA}" \
      org.opencontainers.image.created="${BUILD_TIME}"

CMD ["node", "apps/web/server.js"]
