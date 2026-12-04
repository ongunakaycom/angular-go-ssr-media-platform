package middleware

import (
	"net"
	"net/http"
	"strings"
	"sync"
	"time"

	"golang.org/x/time/rate"

	"github.com/gin-gonic/gin"
)

// tokenBucket holds a rate limiter per client IP.
type tokenBucket struct {
	mu   sync.Mutex
	lims map[string]*rate.Limiter
}

func newTokenBucket() *tokenBucket {
	return &tokenBucket{
		lims: make(map[string]*rate.Limiter),
	}
}

func (tb *tokenBucket) getLimiter(ip string) *rate.Limiter {
	tb.mu.Lock()
	defer tb.mu.Unlock()

	l, ok := tb.lims[ip]
	if !ok {
		// 10 requests per second, burst of 20
		l = rate.NewLimiter(rate.Every(100*time.Millisecond), 20)
		tb.lims[ip] = l
	}
	return l
}

// RateLimit returns a Gin middleware that applies a token-bucket rate limit
// per client IP address. Default: 10 req/s with burst of 20.
func RateLimit() gin.HandlerFunc {
	tb := newTokenBucket()

	return func(c *gin.Context) {
		ip := clientIP(c.Request)

		// X-Forwarded-For handling: take leftmost
		if xff := c.Request.Header.Get("X-Forwarded-For"); xff != "" {
			if idx := strings.Index(xff, ","); idx >= 0 {
				ip = strings.TrimSpace(xff[:idx])
			} else {
				ip = strings.TrimSpace(xff)
			}
		}
		if ip == "" {
			ip, _, _ = net.SplitHostPort(c.Request.RemoteAddr)
		}

		limiter := tb.getLimiter(ip)
		if !limiter.Allow() {
			c.AbortWithStatusJSON(http.StatusTooManyRequests, gin.H{
				"error":       "rate limit exceeded",
				"request_id":  GetRequestID(c),
			})
			return
		}

		c.Next()
	}
}

// Ensure net/http is referenced (avoid unused import).
var _ = http.StatusOK
