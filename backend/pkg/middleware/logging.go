package middleware

import (
	"log/slog"
	"net"
	"net/http"
	"os"
	"strings"
	"time"

	"github.com/gin-gonic/gin"
)

// Logging returns a Gin middleware that emits structured JSON logs
// (method, path, status, latency_ms, request_id, remote_ip) via log/slog.
//
// Every request-derived value passes through sanitizeLogValue so that an
// attacker cannot forge log lines with CR/LF or other control characters
// (CWE-117 log injection).
func Logging() gin.HandlerFunc {
	logger := slog.New(slog.NewJSONHandler(os.Stdout, nil))

	return func(c *gin.Context) {
		start := time.Now()

		// Capture response status via a wrapper
		c.Next()

		latency := time.Since(start)
		fields := []any{
			slog.String("method", sanitizeLogValue(c.Request.Method)),
			slog.String("path", sanitizeLogValue(c.Request.URL.Path)),
			slog.Int("status", c.Writer.Status()),
			slog.Int64("latency_ms", latency.Milliseconds()),
			slog.String("request_id", sanitizeLogValue(GetRequestID(c))),
			slog.String("remote_ip", sanitizeLogValue(clientIP(c.Request))),
		}
		logger.Info("http_request", fields...)
	}
}

// sanitizeLogValue removes CR/LF and any control character (except tab) from
// user-controlled input before it is written to a log sink. This prevents
// log forging / CWE-117 log injection.
func sanitizeLogValue(v string) string {
	v = strings.ReplaceAll(v, "\n", "")
	v = strings.ReplaceAll(v, "\r", "")
	return strings.Map(func(r rune) rune {
		if r < 0x20 && r != '\t' {
			return -1
		}
		if r == 0x7f {
			return -1
		}
		return r
	}, v)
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
