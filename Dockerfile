# ── Stage 1: deps ─────────────────────────────────────────────────────────────
# Install production + dev dependencies so the build stage has everything it needs.
FROM node:20-alpine AS deps
WORKDIR /app

# Install libc compat for Alpine + node-gyp native bindings (if any)
RUN apk add --no-cache libc6-compat

COPY package.json package-lock.json ./
RUN npm ci

# ── Stage 2: builder ──────────────────────────────────────────────────────────
# Build the Next.js production bundle.
FROM node:20-alpine AS builder
WORKDIR /app

COPY --from=deps /app/node_modules ./node_modules
COPY . .

# Next.js collects anonymous telemetry – disable it inside CI / Docker.
ENV NEXT_TELEMETRY_DISABLED=1

RUN npm run build

# ── Stage 3: runner ───────────────────────────────────────────────────────────
# Only the compiled output + production node_modules go into the final image.
FROM node:20-alpine AS runner
WORKDIR /app

ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1

# Create a non-root user for security
RUN addgroup --system --gid 1001 nodejs && \
    adduser  --system --uid 1001 nextjs

# Copy public assets (add a public/ folder if you have static assets)
# COPY --from=builder /app/public ./public

# Copy the standalone Next.js output and static files
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static   ./.next/static

USER nextjs

EXPOSE 3000

ENV PORT=3000
ENV HOSTNAME="0.0.0.0"

# `server.js` is produced by Next.js standalone output
CMD ["node", "server.js"]
