FROM node:24-bookworm-slim AS build
WORKDIR /src
ENV NEXT_TELEMETRY_DISABLED=1
RUN npm install --global pnpm@10.33.4
COPY . .
RUN --mount=type=cache,target=/pnpm/store pnpm install --store-dir /pnpm/store --frozen-lockfile --filter . --filter v4... --filter shadcn...
ARG NEXT_PUBLIC_APP_URL=https://ui.jackkkonggg.xyz
ENV NEXT_PUBLIC_APP_URL=$NEXT_PUBLIC_APP_URL VEGA_STANDALONE=1
RUN pnpm --filter v4 build && pnpm --filter v4 test

FROM node:24-bookworm-slim
WORKDIR /app
ENV NODE_ENV=production NEXT_TELEMETRY_DISABLED=1 HOSTNAME=0.0.0.0 PORT=3000
COPY --from=build --chown=node:node /src/apps/v4/.next/standalone/ ./
COPY --from=build --chown=node:node /src/apps/v4/.next/static/ ./apps/v4/.next/static/
COPY --from=build --chown=node:node /src/apps/v4/public/ ./apps/v4/public/
COPY --from=build --chown=node:node /src/apps/v4/content/ ./apps/v4/content/
USER node
EXPOSE 3000
CMD ["node", "apps/v4/server.js"]
