FROM node:24-alpine AS builder

LABEL maintainer="MorfeiSYS/NEXT-dimension"

WORKDIR /home/node/matrix-dimension

# Prebuilt sqlite3 (linuxmusl) and sharp (@img/*). No compiler toolchain:
# a missing prebuild fails npm ci instead of falling through to node-gyp.
ENV npm_config_build_from_source=false \
    SHARP_IGNORE_GLOBAL_LIBVIPS=1

COPY package.json package-lock.json ./
COPY scripts ./scripts
COPY docker-entrypoint.sh ./

RUN chown -R node:node /home/node/matrix-dimension

USER node

COPY --chown=node:node . /home/node/matrix-dimension

RUN npm ci && \
    node /home/node/matrix-dimension/scripts/convert-newlines.js /home/node/matrix-dimension/docker-entrypoint.sh && \
    NODE_ENV=production npm run build

FROM node:24-alpine

WORKDIR /home/node/matrix-dimension

ENV npm_config_build_from_source=false \
    SHARP_IGNORE_GLOBAL_LIBVIPS=1

RUN mkdir -p /data && \
    chown -R node:node /home/node/matrix-dimension /data

COPY --from=builder --chown=node:node /home/node/matrix-dimension/docker-entrypoint.sh /docker-entrypoint.sh
COPY --from=builder --chown=node:node /home/node/matrix-dimension/build ./build
COPY --from=builder --chown=node:node /home/node/matrix-dimension/package.json /home/node/matrix-dimension/package-lock.json ./
COPY --from=builder --chown=node:node /home/node/matrix-dimension/config ./config

USER node

RUN npm ci --omit=dev

ENV DIMENSION_DB_PATH=/data/dimension.db

EXPOSE 8184

HEALTHCHECK --interval=30s --timeout=5s --start-period=60s --retries=3 \
  CMD node -e "fetch('http://127.0.0.1:8184/').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"

ENTRYPOINT ["/docker-entrypoint.sh"]