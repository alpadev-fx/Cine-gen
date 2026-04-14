FROM node:20-alpine

WORKDIR /app

# Install ffmpeg for video merging
RUN apk add --no-cache ffmpeg

# Install dependencies
COPY package.json package-lock.json ./
RUN npm ci

# Copy source
COPY . .

# Generate Prisma client
RUN npx prisma generate
