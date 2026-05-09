# Gunakan base image official golang berbasis Alpine (ringan)
FROM golang:1.21-alpine AS builder

# Set directory kerja di dalam container
WORKDIR /app

# Salin module files dan download dependencies
COPY go.mod ./
# Uncomment jika go.sum ada
# COPY go.sum ./ 
RUN go mod download

# Salin source code
COPY main.go ./

# Build aplikasi Go secara optimal
RUN CGO_ENABLED=0 GOOS=linux go build -o hantugelut .

# Gunakan base image scratch / alpine untuk production (sangat kecil dan aman)
FROM alpine:latest  
WORKDIR /root/

# Salin binary dari stage builder
COPY --from=builder /app/hantugelut .

# Ekspos port default (Cloud Run uses 8080 by default)
EXPOSE 8080

# Jalankan file executable
CMD ["./hantugelut"]
