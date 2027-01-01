# ==========================================
# 1. Dependencies
# ==========================================
FROM node:22-bookworm-slim AS deps

WORKDIR /app

COPY package.json package-lock.json ./
COPY packages/shared/package.json ./packages/shared/package.json
COPY apps/services/package.json ./apps/services/package.json
COPY apps/dashboards/company-dashboard/package.json ./apps/dashboards/company-dashboard/package.json
COPY apps/dashboards/admin-dashboard/package.json ./apps/dashboards/admin-dashboard/package.json

RUN npm ci --workspace=@gr/company-dashboard --include-workspace-root=false


# ==========================================
# 2. Builder
# ==========================================
FROM node:22-bookworm-slim AS builder

WORKDIR /app

COPY --from=deps /app/node_modules ./node_modules
COPY --from=deps /app/package.json ./
COPY --from=deps /app/package-lock.json ./
COPY packages/shared ./packages/shared
COPY apps/dashboards/company-dashboard ./apps/dashboards/company-dashboard

ENV NEXT_TELEMETRY_DISABLED=1
ENV POS_API_URL=http://services:8002
ENV ADMIN_APP_URL=http://admin-dashboard:2001

RUN npm run build --workspace=@gr/company-dashboard


# ==========================================
# 3. Production Runner
# ==========================================
FROM node:22-bookworm-slim AS runner

WORKDIR /app

ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
ENV PORT=2000
ENV HOSTNAME=0.0.0.0
ENV POS_API_URL=http://services:8002
ENV ADMIN_APP_URL=http://admin-dashboard:2001

COPY --from=builder /app/package.json ./
COPY --from=builder /app/package-lock.json ./
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/apps/dashboards/company-dashboard ./apps/dashboards/company-dashboard

WORKDIR /app/apps/dashboards/company-dashboard

EXPOSE 2000

CMD ["npm", "run", "start"]
