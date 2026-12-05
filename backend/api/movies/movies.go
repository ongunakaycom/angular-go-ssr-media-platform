package main

import (
	"encoding/json"
	"net/http"
	"strings"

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

// Handler serves GET /api/v1/movies (list) and GET /api/v1/movies/search?q=.
// Both Vercel routes rewrite to this file, so the presence of a `q` query
// parameter (or a /search path suffix) selects search, otherwise list.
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
	svc := service.NewMovieService()

	q := r.URL.Query().Get("q")
	isSearch := q != "" || strings.HasSuffix(r.URL.Path, "/search")

	if isSearch {
		if q == "" {
			w.WriteHeader(http.StatusBadRequest)
			json.NewEncoder(w).Encode(map[string]string{"error": "query parameter required"})
			return
		}
		json.NewEncoder(w).Encode(svc.Search(q))
		return
	}

	json.NewEncoder(w).Encode(svc.List())
}
