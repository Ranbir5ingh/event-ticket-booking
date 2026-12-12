# Free-tier Render image for the NestJS API (SQLite + seed on boot).
FROM node:20-bookworm-slim
WORKDIR /app

COPY package.json ./
RUN npm install --omit=dev=false

COPY prisma ./prisma
COPY nest-cli.json tsconfig.json tsconfig.build.json ./
COPY src ./src
COPY scripts ./scripts

RUN npx prisma generate && npx nest build

ENV NODE_ENV=production
ENV DATABASE_URL=file:./demo.db
EXPOSE 10000

CMD ["sh", "-c", "npx prisma db push && node scripts/seed.mjs && node dist/main.js"]
