# Dockerfile for BullMQ Worker
FROM node:20-alpine

# Install OpenSSL (required for Prisma Query Engine on Alpine)
RUN apk add --no-cache openssl

# Set working directory
WORKDIR /usr/src/app

# Copy package.json files
COPY package*.json ./
COPY packages/database/package.json ./packages/database/
COPY packages/scanner-core/package.json ./packages/scanner-core/
COPY packages/security-rules/package.json ./packages/security-rules/
COPY packages/shared/package.json ./packages/shared/
COPY workers/scanner/package.json ./workers/scanner/

# Install all dependencies using npm workspaces
RUN npm install

# Copy source code
COPY . .

# Build packages and worker
RUN npx prisma generate --schema=./packages/database/prisma/schema.prisma
RUN npm run build --workspace=packages/shared && npm run build --workspace=packages/database && npm run build --workspace=packages/scanner-core && npm run build --workspace=packages/security-rules && npm run build --workspace=workers/scanner
# Set the command to run the worker
CMD ["node", "workers/scanner/dist/index.js"]
