FROM oven/bun:1-alpine
WORKDIR /app

ENV NODE_ENV=production
ENV PORT=3000

COPY package.json bun.lock tsconfig.json ./
RUN bun install --frozen-lockfile --production --ignore-scripts

COPY src ./src

EXPOSE 3000

CMD ["bun", "src/server.ts"]
