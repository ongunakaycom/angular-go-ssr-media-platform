package middleware

import "github.com/gin-gonic/gin"

// SecurityHeaders sets browser hardening headers on every API response.
//
// The API serves JSON only, so the CSP is locked to 'none' — it exists to make
// any accidental HTML response inert (defence in depth against reflected XSS).
// HSTS is safe here because the API is only ever reachable over HTTPS on
// Vercel; the header is ignored by browsers on plain HTTP.
func SecurityHeaders() gin.HandlerFunc {
	return func(c *gin.Context) {
		h := c.Writer.Header()
		h.Set("Strict-Transport-Security", "max-age=63072000; includeSubDomains; preload")
		h.Set("X-Content-Type-Options", "nosniff")
		h.Set("X-Frame-Options", "DENY")
		h.Set("Referrer-Policy", "strict-origin-when-cross-origin")
		h.Set("Permissions-Policy", "camera=(), microphone=(), geolocation=()")
		h.Set("Content-Security-Policy", "default-src 'none'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'")
		h.Set("Cross-Origin-Resource-Policy", "same-site")
		h.Set("Cross-Origin-Opener-Policy", "same-origin")
		c.Next()
	}
}
