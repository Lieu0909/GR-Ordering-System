FROM node:20-bookworm-slim AS deps
WORKDIR /app
COPY package.json package-lock.json ./
COPY apps/services/package.json ./apps/services/package.json
COPY apps/dashboards/package.json ./apps/dashboards/package.json
RUN npm ci --workspace=@gr/dashboards

FROM node:20-bookworm-slim AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY --from=deps /app/package.json /app/package-lock.json ./
COPY apps/dashboards ./apps/dashboards
ENV NEXT_TELEMETRY_DISABLED=1
ENV POS_API_URL=http://api:8002
RUN npm run build --workspace=@gr/dashboards

FROM node:20-bookworm-slim AS runner
WORKDIR /app
ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
ENV PORT=3000
ENV HOSTNAME=0.0.0.0
ENV POS_API_URL=http://api:8002

COPY --from=builder /app/package.json /app/package-lock.json ./
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/apps/dashboards ./apps/dashboards

WORKDIR /app/apps/dashboards
EXPOSE 3000
CMD ["npm", "run", "start"]
