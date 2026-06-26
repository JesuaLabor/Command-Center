FROM node:20-alpine AS builder

WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

COPY . .
RUN npm run build

# Production stage
FROM node:20-alpine AS runner

WORKDIR /app

ENV NODE_ENV=production

# Copy built application and dependencies to run the preview server
COPY --from=builder /app ./

EXPOSE 3000

CMD ["npm", "run", "preview", "--", "--port", "3000", "--host"]

