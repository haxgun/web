FROM oven/bun:1.4.5-alpine AS builder

WORKDIR /app
RUN apk add --no-cache chromium font-dejavu


COPY package.json bun.lock ./
RUN bun install --frozen-lockfile

COPY . .
RUN bun run build
FROM oven/bun:1.4.5-alpine

WORKDIR /app

COPY package.json bun.lock ./

RUN bun install --production --frozen-lockfile

COPY --from=builder /app/dist ./dist

EXPOSE 4321

ENV HOST=0.0.0.0
ENV PORT=4321

CMD ["bun", "run", "./dist/server/entry.mjs"]
