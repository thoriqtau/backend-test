FROM node:22-alpine

WORKDIR /app

COPY package*.json ./
COPY prisma7.config.ts ./
COPY prisma ./prisma

RUN npm ci

COPY src ./src
COPY tsconfig.json ./
RUN npx prisma generate

EXPOSE 3000

CMD ["sh", "-c", "npx prisma migrate deploy && node --import tsx src/server.ts"]
