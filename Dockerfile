FROM node:24-slim AS client-builder
WORKDIR /app

COPY package.json ./
COPY client/package*.json ./client/
RUN npm --prefix client ci --no-audit --no-fund

COPY client ./client
RUN npm --prefix client run build

FROM node:24-slim AS production
WORKDIR /app
ENV NODE_ENV=production
ENV PORT=5050
ENV HOST=0.0.0.0
ENV DATA_DIR=/data

COPY package.json ./
COPY server/package*.json ./server/
RUN npm --prefix server ci --omit=dev --no-audit --no-fund

COPY server ./server
COPY --from=client-builder /app/client/dist ./client/dist

RUN mkdir -p /data/uploads/menu-pages /data/uploads/site /data/uploads/gallery \
    && chown -R node:node /app /data

USER node
EXPOSE 5050
VOLUME ["/data"]

HEALTHCHECK --interval=30s --timeout=5s --start-period=15s --retries=3 \
  CMD node -e "fetch('http://127.0.0.1:' + (process.env.PORT || 5050) + '/api/health').then((r) => process.exit(r.ok ? 0 : 1)).catch(() => process.exit(1))"

CMD ["node", "server/src/index.js"]
