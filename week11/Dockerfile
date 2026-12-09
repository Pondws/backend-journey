# ---------- Stage 1: build ----------
FROM node:26-slim AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN DATABASE_URL="postgresql://build:build@localhost:5432/build" npx prisma generate

# ---------- Stage 2: runtime ----------
FROM node:26-slim AS runtime
WORKDIR /app
ENV NODE_ENV=production
COPY package.json package-lock.json ./
RUN npm ci --omit=dev --omit-peer && npm cache clean --force
COPY --from=build /app/src ./src
COPY --from=build /app/tsconfig.json ./
USER node
EXPOSE 3000
CMD ["node", "--import", "tsx", "src/server.ts"]