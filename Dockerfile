# ============================================================
# Stage 1: Build the Astro static site
# ============================================================
FROM oven/bun:1-alpine AS builder

WORKDIR /app

# Install dependencies first (cached layer)
COPY package.json bun.lock ./
RUN bun install --frozen-lockfile

# Copy source and build
COPY . .
RUN bun run build

# ============================================================
# Stage 2: Serve the static output with `serve`
# ============================================================
FROM oven/bun:1-alpine

WORKDIR /app
COPY --from=builder /app/dist ./dist

EXPOSE 5173

CMD ["bun", "x", "serve", "dist", "-l", "5173"]