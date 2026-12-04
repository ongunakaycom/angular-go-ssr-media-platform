package handler

import (
	"angular-go-ssr-media-platform/backend/internal/service"

	"github.com/gin-gonic/gin"
)

type Handler struct {
	Movie *MovieHandler
	Health *HealthHandler
}

func NewHandler(movieSvc *service.MovieService) *Handler {
	return &Handler{
		Movie:  NewMovieHandler(movieSvc),
		Health: NewHealthHandler(),
	}
}

func SetupRoutes(h *Handler) *gin.Engine {
	router := gin.New()
	router.Use(gin.Logger())
	router.Use(gin.Recovery())

	v1 := router.Group("/api/v1")
	{
		v1.GET("/health", h.Health.Health)
		v1.GET("/movies", h.Movie.ListMovies)
		v1.GET("/movies/:id", h.Movie.GetMovie)
		v1.GET("/movies/search", h.Movie.SearchMovies)
	}

	return router
}
