# syntax=docker/dockerfile:1

FROM docker.io/library/node:lts-alpine AS web-builder
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund
COPY . .
ENV ACCUSTANDARD_BASE_PATH=""
RUN npm run build

FROM --platform=$BUILDPLATFORM docker.io/library/golang:alpine AS go-builder
ARG TARGETOS TARGETARCH
WORKDIR /src
COPY backend/go.mod backend/go.sum ./
RUN go mod download
COPY backend ./
RUN CGO_ENABLED=0 GOOS=${TARGETOS:-linux} GOARCH=${TARGETARCH} go build -trimpath -ldflags="-s -w" -o /accustandard-app ./cmd/server

FROM --platform=$BUILDPLATFORM docker.io/library/alpine:latest AS runtime-assets
RUN apk add --no-cache ca-certificates tzdata

FROM docker.io/library/alpine:latest
RUN addgroup -S app && adduser -S -G app app
WORKDIR /app
COPY --from=runtime-assets /etc/ssl/certs/ca-certificates.crt /etc/ssl/certs/ca-certificates.crt
COPY --from=runtime-assets /usr/share/zoneinfo /usr/share/zoneinfo
COPY --from=go-builder /accustandard-app /app/accustandard-app
COPY --from=web-builder /app/out /app/public
COPY backend/migrations /app/migrations
COPY backend/docker-entrypoint.sh /app/docker-entrypoint.sh
RUN chmod 0555 /app/docker-entrypoint.sh /app/accustandard-app
ENV PORT=8080
ENV STATIC_DIR=/app/public
EXPOSE 8080
USER app
CMD ["/app/docker-entrypoint.sh"]
