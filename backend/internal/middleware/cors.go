package middleware

import (
	"net/http"
	"os"
	"strings"

	"github.com/gin-gonic/gin"
)

// CORS returns a Gin middleware that restricts Access-Control-Allow-Origin
// to origins listed in the ALLOWED_ORIGINS environment variable
// (comma-separated). Defaults to localhost + a Firebase Hosting domain.
func CORS() gin.HandlerFunc {
	allowedOrigins := loadAllowedOrigins()

	return func(c *gin.Context) {
		origin := c.Request.Header.Get("Origin")

		if isAllowed(origin, allowedOrigins) {
			c.Header("Access-Control-Allow-Origin", origin)
		} else {
			// Still set a safe default to avoid browser CORS misfires on non-matching origins
			c.Header("Access-Control-Allow-Origin", "")
		}

		c.Header("Access-Control-Allow-Methods", "GET, HEAD, OPTIONS")
		c.Header("Access-Control-Allow-Headers", "X-Request-ID, Content-Type, Authorization")
		c.Header("Access-Control-Max-Age", "86400")

		if c.Request.Method == http.MethodOptions {
			c.AbortWithStatus(http.StatusNoContent)
			return
		}

		c.Next()
	}
}

func loadAllowedOrigins() []string {
	env := os.Getenv("ALLOWED_ORIGINS")
	if env == "" {
		// Defaults: localhost for dev + Vercel frontend domains (preview + production)
		return []string{
			"http://localhost:4200",
			"http://localhost:4000",
			"http://localhost:3000",
			"https://angular-go-ssr-media-platform.vercel.app",
			"https://angular-go-ssr-media-platform-git-main-ongun-akays-projects.vercel.app",
		}
	}
	origins := strings.Split(env, ",")
	for i := range origins {
		origins[i] = strings.TrimSpace(origins[i])
	}
	return origins
}

func isAllowed(origin string, allowed []string) bool {
	if origin == "" {
		return false
	}
	for _, a := range allowed {
		if a == origin {
			return true
		}
	}
	return false
}
