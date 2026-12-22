FROM node:24-slim AS build
WORKDIR /website
RUN corepack enable

COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
RUN pnpm install --frozen-lockfile

COPY . .
RUN pnpm build

FROM debian:13-slim
WORKDIR /website
# The version in package.json, which the tests use too
COPY --from=build /website/node_modules/bun/bin/bun.exe /usr/local/bin/bun
COPY --from=build /website/.output .output

USER nobody
ENV NODE_ENV=production PORT=3000
# In seconds. The website keeps idle connections to akatsuki-api, profile-history-service and the game server for an hour,
# instead of Bun's 5 minutes. They keep them for longer, so the website closes them first.
ENV BUN_CONFIG_HTTP_IDLE_TIMEOUT=3600
EXPOSE 3000
HEALTHCHECK --interval=10s --timeout=5s --start-period=10s \
  CMD ["bun", "-e", "fetch(`http://127.0.0.1:${process.env.PORT}/_health`).then(({ ok }) => process.exit(ok ? 0 : 1))"]
CMD ["bun", ".output/server/index.mjs"]
