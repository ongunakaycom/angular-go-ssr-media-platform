package handler

import (
	"encoding/json"
	"net/http"

	"angular-go-ssr-media-platform/backend/internal/service"
)

// The API is public and read-only, so any origin is allowed: the frontend is
// served from Vercel, Firebase Hosting and localhost, and hosts may change.
func setCORSHeaders(w http.ResponseWriter, origin string) {
	if origin == "" {
		origin = "*"
	}
	w.Header().Set("Access-Control-Allow-Origin", origin)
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
