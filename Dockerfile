# Base image
FROM node:20-slim AS base

RUN npm install -g corepack@latest

# (Optional) Disable integrity verification in case of persistent issues
ENV COREPACK_INTEGRITY_KEYS=0

ENV PNPM_HOME="/pnpm"
ENV PATH="$PNPM_HOME:$PATH"

RUN corepack enable && corepack use pnpm@10.2.0

WORKDIR /app

# Stage 1: Install production dependencies
FROM base AS prod-deps
COPY pnpm-lock.yaml package.json ./
RUN --mount=type=cache,id=pnpm,target=/pnpm/store pnpm install --prod --frozen-lockfile

# Stage 2: Build the application
FROM base AS build
COPY . .
RUN --mount=type=cache,id=pnpm,target=/pnpm/store pnpm install --frozen-lockfile
RUN pnpm run build

# Stage 3: Final production image
FROM base
COPY --from=prod-deps /app/node_modules ./node_modules
COPY --from=prod-deps /app/package.json ./package.json
COPY --from=build /app/.next ./.next
COPY --from=build /app/public ./public
COPY --from=build /app/next.config.mjs ./next.config.mjs
COPY .env .env

EXPOSE 3000
CMD ["pnpm", "start"]
