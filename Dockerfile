FROM node:24-bookworm-slim
RUN apt-get update && apt-get install -y --no-install-recommends openssl ca-certificates
WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1

# postinstall runs `prisma generate`, which wants a DATABASE_URL but never connects. The build does not need a database.
COPY package.json package-lock.json prisma.config.ts ./
COPY prisma ./prisma
RUN DATABASE_URL=postgresql://build@localhost:5432/build npm ci
COPY . .
RUN DATABASE_URL=postgresql://build@localhost:5432/build npx next build && chown -R node:node .next

ENV NODE_ENV=production
USER node
EXPOSE 3000
CMD ["sh", "docker/start.sh"]
