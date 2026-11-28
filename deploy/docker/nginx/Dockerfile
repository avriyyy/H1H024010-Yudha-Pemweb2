FROM node:24-alpine AS frontend

WORKDIR /web
COPY frontend-pemweb2/package.json frontend-pemweb2/package-lock.json ./
RUN npm ci
COPY frontend-pemweb2/ ./

ARG VITE_API_LARAVEL
ARG VITE_API_FIBER
ARG VITE_BACKEND
ARG VITE_API_KEY_FIBER
RUN VITE_API_LARAVEL="$VITE_API_LARAVEL" \
    VITE_API_FIBER="$VITE_API_FIBER" \
    VITE_BACKEND="$VITE_BACKEND" \
    VITE_API_KEY_FIBER="$VITE_API_KEY_FIBER" \
    npm run build

FROM nginx:alpine
COPY --from=frontend /web/dist /usr/share/nginx/html
COPY deploy/docker/nginx/nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
