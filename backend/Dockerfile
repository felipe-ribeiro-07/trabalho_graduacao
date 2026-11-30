FROM node:20-alpine AS deps
RUN corepack enable
WORKDIR /app
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml* ./
RUN pnpm install --prod --frozen-lockfile

FROM node:20-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production

# Permite rodar o projeto híbrido (JS + TS) e resolver os paths do tsconfig
RUN npm install -g tsx

COPY --from=deps /app/node_modules ./node_modules
COPY package.json tsconfig.json server.js app.js ./
COPY src ./src

# Roda como usuário sem privilégios
USER node

EXPOSE 3000
CMD ["tsx", "server.js"]