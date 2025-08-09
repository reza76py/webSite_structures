FROM node:20-alpine

WORKDIR /usr/src/app

# Install deps first (better caching)
COPY package.json package-lock.json* ./
RUN npm ci || npm i

# Copy app (mounted as volume in compose during dev)
COPY . .

# Expose dev port (vite)
EXPOSE 5173
