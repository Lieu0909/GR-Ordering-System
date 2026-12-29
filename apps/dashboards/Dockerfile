# ==========================================
# 1. Dependencies
# ==========================================
FROM node:20-bookworm-slim AS deps

WORKDIR /app

# Copy root package files
COPY package.json package-lock.json ./

# Copy workspace package files
COPY apps/services/package.json ./apps/services/package.json
COPY apps/dashboards/package.json ./apps/dashboards/package.json

# Install dashboard workspace dependencies
RUN npm ci --workspace=@gr/dashboards --include-workspace-root=false


# ==========================================
# 2. Builder
# ==========================================
FROM node:20-bookworm-slim AS builder

WORKDIR /app

# Copy installed dependencies
COPY --from=deps /app/node_modules ./node_modules

# Copy root package files
COPY --from=deps /app/package.json ./
COPY --from=deps /app/package-lock.json ./

# Copy dashboard source code
COPY apps/dashboards ./apps/dashboards

# Environment variables
ENV NEXT_TELEMETRY_DISABLED=1
ENV POS_API_URL=http://services:8002

# Build Next.js dashboard
RUN npm run build --workspace=@gr/dashboards


# ==========================================
# 3. Production Runner
# ==========================================
FROM node:20-bookworm-slim AS runner

WORKDIR /app

ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
ENV PORT=2000
ENV HOSTNAME=0.0.0.0
ENV POS_API_URL=http://services:8002

# Copy package files
COPY --from=builder /app/package.json ./
COPY --from=builder /app/package-lock.json ./

# Copy dependencies
COPY --from=builder /app/node_modules ./node_modules

# Copy dashboard application
COPY --from=builder /app/apps/dashboards ./apps/dashboards

WORKDIR /app/apps/dashboards

EXPOSE 2000

CMD ["npm", "run", "start"]
