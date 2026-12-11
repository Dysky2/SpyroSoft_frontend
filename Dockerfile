# Stage 1: build the static files.
FROM node:26-alpine AS build
WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

# Lint and tests run in CI, so the image build only compiles.
COPY . .
RUN npm run build

# Stage 2: nginx serves dist/ and forwards /api to the backend.
FROM nginx:1.29-alpine

# The official image renders templates/*.template with environment variables on start.
COPY nginx/default.conf.template /etc/nginx/templates/default.conf.template
COPY --from=build /app/dist /usr/share/nginx/html

ENV BACKEND_URL=http://dysky_spyrosoft_backend:8080

EXPOSE 80
