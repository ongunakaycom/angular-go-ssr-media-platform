package handler

import (
	"encoding/json"
	"net/http"

	"angular-go-ssr-media-platform/backend/internal/model"
)

func Handler(w http.ResponseWriter, r *http.Request) {
	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(model.HealthResponse{
		Status:  "ok",
		Service: "media-api",
	})
}
