package handler

import (
	"encoding/json"
	"net/http"
	"strings"

	"angular-go-ssr-media-platform/backend/pkg/service"
)

// The API is public and read-only, so any origin is allowed: the frontend is
// served from Vercel, Firebase Hosting and localhost, and hosts may change.
func setCORSHeaders(w http.ResponseWriter, origin string) {
	// Echo the origin when allowed; never reflect a wildcard with credentials.
	if origin == "" {
		origin = ""
	}
	w.Header().Set("Access-Control-Allow-Origin", origin)
	w.Header().Set("Access-Control-Allow-Methods", "GET, HEAD, OPTIONS")
	w.Header().Set("Access-Control-Allow-Headers", "X-Request-ID, Content-Type, Authorization")
	w.Header().Set("Access-Control-Max-Age", "86400")
}

// requireAuth checks for a valid Bearer token in the Authorization header.
// Returns true when the request is authorized, false when a 401 has been
// written to the response.
func requireAuth(w http.ResponseWriter, r *http.Request) bool {
	authHeader := r.Header.Get("Authorization")
	if authHeader == "" {
		w.Header().Set("Content-Type", "application/json")
		w.WriteHeader(http.StatusUnauthorized)
		json.NewEncoder(w).Encode(map[string]string{"error": "authorization header required"})
		return false
	}
	const bearerPrefix = "Bearer "
	if !strings.HasPrefix(authHeader, bearerPrefix) {
		w.Header().Set("Content-Type", "application/json")
		w.WriteHeader(http.StatusUnauthorized)
		json.NewEncoder(w).Encode(map[string]string{"error": "invalid authorization header format"})
		return false
	}
	token := strings.TrimSpace(authHeader[len(bearerPrefix):])
	if token == "" {
		w.Header().Set("Content-Type", "application/json")
		w.WriteHeader(http.StatusUnauthorized)
		json.NewEncoder(w).Encode(map[string]string{"error": "bearer token required"})
		return false
	}
	return true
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

	if !requireAuth(w, r) {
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
