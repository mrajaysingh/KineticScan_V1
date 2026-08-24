FROM node:20-alpine AS builder

WORKDIR /usr/src/app

# Install OpenSSL for Prisma
RUN apk add --no-cache openssl

# Copy root package files
COPY package.json package-lock.json ./

# Copy all workspace package.json files so npm can resolve workspaces
COPY apps/web/package.json ./apps/web/
COPY packages/database/package.json ./packages/database/
COPY packages/shared/package.json ./packages/shared/
COPY workers/scanner/package.json ./workers/scanner/

# Install dependencies
RUN npm ci

# Copy the rest of the application code
COPY . .

# Set environment variables for build
ENV NEXT_TELEMETRY_DISABLED 1
ENV NODE_ENV production

# Generate Prisma client
RUN npm run db:generate

# Build packages and the web application
RUN npm run build --workspace=packages/shared && npm run build --workspace=packages/database && npm run build --workspace=apps/web

FROM node:20-alpine AS runner

WORKDIR /usr/src/app
ENV NODE_ENV production
ENV NEXT_TELEMETRY_DISABLED 1

RUN apk add --no-cache openssl

# Copy dependencies and built output from builder
COPY --from=builder /usr/src/app ./

# Next.js defaults to port 3000
EXPOSE 3000

# Start the application using npm workspace command
CMD ["npm", "start", "--workspace=apps/web"]
