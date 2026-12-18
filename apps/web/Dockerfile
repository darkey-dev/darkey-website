FROM node:24-alpine

RUN apk add --no-cache libc6-compat
RUN npm install -g corepack@latest && corepack enable pnpm

WORKDIR /app
COPY . .

ENV CI=true
RUN pnpm install --frozen-lockfile

WORKDIR /app/apps/web

# The tuyau registry (@generated/registry) is only written when routes are scanned,
# which `ace build` never does; `ace codegen` boots the app for that, so it needs a
# throwaway env that must not leak into the image.
RUN cp .env.example .env \
  && APP_KEY=build-only-placeholder-key-0000000 node ace codegen \
  && rm .env

RUN node ace build

# The build output resolves its dependencies from apps/web/node_modules, one level up.
WORKDIR /app/apps/web/build

ENV NODE_ENV=production HOST=0.0.0.0 PORT=3333
EXPOSE 3333

CMD ["node", "bin/server.js"]
