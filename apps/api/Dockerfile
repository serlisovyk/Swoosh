FROM node:24-alpine AS build

ENV HUSKY=0

WORKDIR /repo

RUN corepack enable

COPY package.json pnpm-lock.yaml pnpm-workspace.yaml tsconfig.base.json ./
COPY packages/shared/package.json packages/shared/
COPY apps/api/package.json apps/api/

RUN pnpm install --frozen-lockfile --filter "@swoosh/api..."

COPY packages/shared packages/shared
COPY apps/api apps/api

RUN pnpm --filter "@swoosh/api..." build
RUN pnpm --filter @swoosh/api deploy --prod --legacy /deploy

FROM node:24-alpine

ENV NODE_ENV=production

WORKDIR /app

COPY --from=build /deploy/node_modules node_modules
COPY --from=build /deploy/package.json /deploy/drizzle.config.ts ./
COPY --from=build /deploy/drizzle drizzle
COPY --from=build /deploy/dist dist

USER node

CMD ["node", "dist/main.js"]
