package handler

import (
	"encoding/json"
	"net/http"

	"angular-go-ssr-media-platform/backend/pkg/model"
)

// setCORSHeaders mirrors the other serverless entrypoints: echo the caller's
// origin for this public, credential-free discovery document.
func setCORSHeaders(w http.ResponseWriter, origin string) {
	w.Header().Set("Access-Control-Allow-Origin", origin)
	w.Header().Set("Access-Control-Allow-Methods", "GET, HEAD, OPTIONS")
	w.Header().Set("Access-Control-Allow-Headers", "X-Request-ID, Content-Type, Authorization")
	w.Header().Set("Access-Control-Max-Age", "86400")
}

// Handler serves GET /api/v1/agent on Vercel Serverless. The public capability
// manifest lets agents discover auth, rate limits and endpoint safety hints.
func Handler(w http.ResponseWriter, r *http.Request) {
	origin := r.Header.Get("Origin")
	setCORSHeaders(w, origin)

	if r.Method == http.MethodOptions {
		w.WriteHeader(http.StatusNoContent)
		return
	}
	if r.Method != http.MethodGet && r.Method != http.MethodHead {
		w.Header().Set("Content-Type", "application/json")
		w.WriteHeader(http.StatusMethodNotAllowed)
		json.NewEncoder(w).Encode(map[string]string{"error": "method not allowed"})
		return
	}

	w.Header().Set("Content-Type", "application/json")
	w.Header().Set("Cache-Control", "public, max-age=300")
	if r.Method == http.MethodHead {
		w.WriteHeader(http.StatusOK)
		return
	}
	json.NewEncoder(w).Encode(model.DefaultAgentManifest())
}
