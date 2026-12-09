package handler

import (
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"

	"angular-go-ssr-media-platform/backend/pkg/service"
	"github.com/gin-gonic/gin"
)

func setupTestRouter() *gin.Engine {
	gin.SetMode(gin.TestMode)
	svc := service.NewMovieService()
	h := NewHandler(svc)
	return SetupRoutes(h)
}

func TestListMovies(t *testing.T) {
	router := setupTestRouter()
	req := httptest.NewRequest(http.MethodGet, "/api/v1/movies", nil)
	req.Header.Set("Authorization", "Bearer valid-token-123")
	w := httptest.NewRecorder()
	router.ServeHTTP(w, req)

	if w.Code != http.StatusOK {
		t.Fatalf("expected %d, got %d", http.StatusOK, w.Code)
	}
	if !strings.Contains(w.Body.String(), "Inception") {
		t.Error("expected seed movie 'Inception' in response")
	}
}

func TestGetMovie(t *testing.T) {
	router := setupTestRouter()

	// Existing movie
	req := httptest.NewRequest(http.MethodGet, "/api/v1/movies/m1", nil)
	req.Header.Set("Authorization", "Bearer valid-token-123")
	w := httptest.NewRecorder()
	router.ServeHTTP(w, req)
	if w.Code != http.StatusOK {
		t.Fatalf("expected %d, got %d", http.StatusOK, w.Code)
	}

	// Non-existent movie
	req = httptest.NewRequest(http.MethodGet, "/api/v1/movies/nope", nil)
	req.Header.Set("Authorization", "Bearer valid-token-123")
	w = httptest.NewRecorder()
	router.ServeHTTP(w, req)
	if w.Code != http.StatusNotFound {
		t.Fatalf("expected %d, got %d", http.StatusNotFound, w.Code)
	}
}

func TestSearchMovies(t *testing.T) {
	router := setupTestRouter()
	req := httptest.NewRequest(http.MethodGet, "/api/v1/movies/search?q=Matrix", nil)
	req.Header.Set("Authorization", "Bearer valid-token-123")
	w := httptest.NewRecorder()
	router.ServeHTTP(w, req)

	if w.Code != http.StatusOK {
		t.Fatalf("expected %d, got %d", http.StatusOK, w.Code)
	}
	if !strings.Contains(w.Body.String(), "Matrix") {
		t.Error("expected search result containing 'Matrix'")
	}
}

func TestHealth(t *testing.T) {
	router := setupTestRouter()
	req := httptest.NewRequest(http.MethodGet, "/api/v1/health", nil)
	w := httptest.NewRecorder()
	router.ServeHTTP(w, req)

	if w.Code != http.StatusOK {
		t.Fatalf("expected %d, got %d", http.StatusOK, w.Code)
	}
	if !strings.Contains(w.Body.String(), "ok") {
		t.Error("expected health status 'ok'")
	}
}
