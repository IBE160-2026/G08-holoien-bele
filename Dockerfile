FROM node:24-bookworm-slim AS deps
WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1
COPY package.json package-lock.json ./
RUN npm ci

FROM deps AS migrations
COPY scripts/migrate.mjs ./scripts/migrate.mjs
COPY drizzle ./drizzle
CMD ["npm", "run", "migrate"]

FROM deps AS build
COPY . .
RUN npm run build && npm prune --omit=dev

FROM node:24-bookworm-slim AS app
WORKDIR /app
ENV NODE_ENV=production NEXT_TELEMETRY_DISABLED=1
COPY --from=build --chown=node:node /app/.next ./.next
COPY --from=build /app/public ./public
COPY --from=build /app/package.json ./package.json
COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/.docs/planning-artifacts/prds/prd-G08-holoien-bele-2026-11-08/case-data.json ./.docs/planning-artifacts/prds/prd-G08-holoien-bele-2026-11-08/case-data.json
USER node
EXPOSE 3000
CMD ["npm", "start", "--", "--hostname", "0.0.0.0"]
