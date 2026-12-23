package handler

import (
	"angular-go-ssr-media-platform/backend/pkg/middleware"
	"angular-go-ssr-media-platform/backend/pkg/service"

	"github.com/gin-gonic/gin"
)

type Handler struct {
	Movie  *MovieHandler
	Health *HealthHandler
	Agent  *AgentHandler
}

func NewHandler(movieSvc *service.MovieService) *Handler {
	return &Handler{
		Movie:  NewMovieHandler(movieSvc),
		Health: NewHealthHandler(),
		Agent:  NewAgentHandler(),
	}
}

// SetupRoutes configures the Gin router with all middleware and routes.
// Middleware order matters: SecurityHeaders -> RequestID -> Logging -> CORS -> RateLimit -> routes.
func SetupRoutes(h *Handler) *gin.Engine {
	router := gin.New()

	// Recovery prevents panics from crashing the server.
	router.Use(gin.Recovery())

	// 0. Browser hardening headers (HSTS, nosniff, frame-deny, CSP, permissions).
	router.Use(middleware.SecurityHeaders())

	// 1. Request correlation ID (X-Request-ID) — propagated and echoed back.
	router.Use(middleware.RequestID())

	// 2. Structured JSON request logging (method, path, status, latency_ms, request_id, remote_ip).
	router.Use(middleware.Logging())

	// 3. CORS allowlisting via ALLOWED_ORIGINS env var.
	router.Use(middleware.CORS())

	// 4. Token-bucket IP rate limiting (default: 10 req/s, burst 20).
	router.Use(middleware.RateLimit())

	// Public routes (no authentication required).
	v1 := router.Group("/api/v1")
	{
		v1.GET("/health", h.Health.Health)
		v1.GET("/agent", h.Agent.Manifest)
	}

	// Protected routes — authentication required for all media access.
	protected := router.Group("/api/v1")
	protected.Use(middleware.Auth())
	{
		protected.GET("/movies", h.Movie.ListMovies)
		protected.GET("/movies/:id", h.Movie.GetMovie)
		protected.GET("/movies/:id/trailer", h.Movie.GetTrailer)
		protected.GET("/movies/search", h.Movie.SearchMovies)
	}

	return router
}
