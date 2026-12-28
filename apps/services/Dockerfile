FROM node:20-bookworm-slim

WORKDIR /app

COPY package.json package-lock.json ./
COPY apps/services/package.json ./apps/services/package.json
COPY apps/dashboards/package.json ./apps/dashboards/package.json
RUN npm ci --omit=dev --workspace=@gr/services

COPY apps/services ./apps/services

WORKDIR /app/apps/services
ENV NODE_ENV=production
ENV PORT=8002
EXPOSE 8002

CMD ["node", "main.js"]
