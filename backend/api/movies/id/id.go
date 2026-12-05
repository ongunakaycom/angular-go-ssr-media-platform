package main

import (
	"encoding/json"
	"net/http"

	"angular-go-ssr-media-platform/backend/internal/service"
)

// allowedOrigins mirrors backend/internal/middleware/cors.go so browser
// requests from the Vercel frontend are accepted by these serverless functions.
var allowedOrigins = []string{
	"https://angular-go-ssr-media-platform.vercel.app",
	"https://angular-go-ssr-media-platform-git-main-ongun-akays-projects.vercel.app",
	"http://localhost:4200",
	"http://localhost:4000",
}

func setCORSHeaders(w http.ResponseWriter, origin string) {
	allowed := false
	for _, o := range allowedOrigins {
		if o == origin {
			allowed = true
			break
		}
	}
	if allowed {
		w.Header().Set("Access-Control-Allow-Origin", origin)
	}
	w.Header().Set("Access-Control-Allow-Methods", "GET, HEAD, OPTIONS")
	w.Header().Set("Access-Control-Allow-Headers", "X-Request-ID, Content-Type, Authorization")
	w.Header().Set("Access-Control-Max-Age", "86400")
}

// Handler serves GET /api/v1/movies/:id. The movie id arrives as the `id`
// query parameter, per the vercel.json route rewrite (?id=$1).
func Handler(w http.ResponseWriter, r *http.Request) {
	origin := r.Header.Get("Origin")
	setCORSHeaders(w, origin)

	if r.Method == http.MethodOptions {
		w.WriteHeader(http.StatusNoContent)
		return
	}
	if r.Method != http.MethodGet {
		w.Header().Set("Content-Type", "application/json")
		w.WriteHeader(http.StatusMethodNotAllowed)
		json.NewEncoder(w).Encode(map[string]string{"error": "method not allowed"})
		return
	}

	w.Header().Set("Content-Type", "application/json")
	id := r.URL.Query().Get("id")
	if id == "" {
		w.WriteHeader(http.StatusBadRequest)
		json.NewEncoder(w).Encode(map[string]string{"error": "movie id required"})
		return
	}

	svc := service.NewMovieService()
	m, err := svc.Get(id)
	if err != nil {
		w.WriteHeader(http.StatusNotFound)
		json.NewEncoder(w).Encode(map[string]string{"error": "movie not found"})
		return
	}

	json.NewEncoder(w).Encode(m)
}
