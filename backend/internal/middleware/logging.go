package middleware

import (
	"log/slog"
	"net"
	"net/http"
	"os"
	"strconv"
	"strings"
	"time"

	"github.com/gin-gonic/gin"
)

// Logging returns a Gin middleware that emits structured JSON logs
// (method, path, status, latency_ms, request_id, remote_ip) via log/slog.
func Logging() gin.HandlerFunc {
	logger := slog.New(slog.NewJSONHandler(os.Stdout, nil))

	return func(c *gin.Context) {
		start := time.Now()

		// Capture response status via a wrapper
		c.Next()

		latency := time.Since(start)
		fields := []any{
			slog.String("method", c.Request.Method),
			slog.String("path", c.Request.URL.Path),
			slog.Int("status", c.Writer.Status()),
			slog.Int64("latency_ms", latency.Milliseconds()),
			slog.String("request_id", GetRequestID(c)),
			slog.String("remote_ip", clientIP(c.Request)),
		}
		logger.Info("http_request", fields...)
	}
}

func clientIP(r *http.Request) string {
	// Check X-Forwarded-For first (proxy/CDN)
	if xff := r.Header.Get("X-Forwarded-For"); xff != "" {
		// Take the leftmost (original client) IP
		if idx := strings.Index(xff, ","); idx >= 0 {
			return strings.TrimSpace(xff[:idx])
		}
		return strings.TrimSpace(xff)
	}
	if xrip := r.Header.Get("X-Real-Ip"); xrip != "" {
		return xrip
	}
	ip, _, err := net.SplitHostPort(r.RemoteAddr)
	if err != nil {
		return r.RemoteAddr
	}
	return ip
}

// Ensure slog is used (avoid unused import warnings in older Go).
var _ = strconv.Itoa
var _ = slog.Level{}
