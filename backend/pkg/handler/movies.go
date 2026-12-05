package handler

import (
	"net/http"
	"strconv"

	"angular-go-ssr-media-platform/backend/pkg/service"

	"github.com/gin-gonic/gin"
)

type MovieHandler struct {
	svc *service.MovieService
}

func NewMovieHandler(svc *service.MovieService) *MovieHandler {
	return &MovieHandler{svc: svc}
}

func (h *MovieHandler) ListMovies(c *gin.Context) {
	movies := h.svc.List()
	c.JSON(http.StatusOK, movies)
}

func (h *MovieHandler) GetMovie(c *gin.Context) {
	id := c.Param("id")
	m, err := h.svc.Get(id)
	if err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "movie not found"})
		return
	}
	c.JSON(http.StatusOK, m)
}

func (h *MovieHandler) SearchMovies(c *gin.Context) {
	q := c.Query("q")
	if q == "" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "query parameter required"})
		return
	}
	results := h.svc.Search(q)
	c.JSON(http.StatusOK, results)
}

// GetTrailer returns the YouTube trailer key for a movie.
func (h *MovieHandler) GetTrailer(c *gin.Context) {
	id := c.Param("id")
	t, err := h.svc.Trailer(id)
	if err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "trailer not found"})
		return
	}
	c.JSON(http.StatusOK, t)
}

func PaginationParams(c *gin.Context) (int, int) {
	page, _ := strconv.Atoi(c.DefaultQuery("page", "1"))
	limit, _ := strconv.Atoi(c.DefaultQuery("limit", "20"))
	if page < 1 {
		page = 1
	}
	if limit < 1 || limit > 100 {
		limit = 20
	}
	return page, limit
}
