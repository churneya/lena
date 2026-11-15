FROM node:24-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY index.html tsconfig.json ./
COPY public ./public
COPY src ./src
RUN npm run build

FROM nginx:stable-alpine
# jq safely serializes public settings; tzdata validates IANA identifiers.
RUN apk add --no-cache jq tzdata
COPY --from=build /app/dist /usr/share/nginx/html
COPY docker/nginx.conf /etc/nginx/conf.d/default.conf
COPY docker/validate-date.jq /etc/lena/validate-date.jq
COPY --chmod=755 docker/40-runtime-config.sh /docker-entrypoint.d/40-runtime-config.sh
EXPOSE 80
