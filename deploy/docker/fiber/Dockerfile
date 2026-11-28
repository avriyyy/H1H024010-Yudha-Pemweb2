FROM golang:1.27-alpine AS build

WORKDIR /src
COPY latihan-fiber/go.mod latihan-fiber/go.sum ./
RUN go mod download
COPY latihan-fiber/ ./
RUN CGO_ENABLED=0 GOOS=linux GOARCH=amd64 go build -ldflags="-s -w" -o /api ./cmd/api

FROM alpine:3.21
RUN apk add --no-cache ca-certificates tzdata
COPY --from=build /api /api
EXPOSE 3000
ENTRYPOINT ["/api"]
