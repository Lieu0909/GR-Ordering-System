FROM node:20-bookworm-slim

WORKDIR /app

COPY package.json package-lock.json ./
COPY apps/api/package.json ./apps/api/package.json
COPY apps/web/package.json ./apps/web/package.json
RUN npm ci --omit=dev --workspace=@gr/api

COPY apps/api ./apps/api

WORKDIR /app/apps/api
ENV NODE_ENV=production
ENV PORT=8002
EXPOSE 8002

CMD ["node", "main.js"]
