package handler

import (
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"

	"angular-go-ssr-media-platform/backend/pkg/model"
)

func TestAgentManifestIsPublicAndMachineReadable(t *testing.T) {
	router := setupTestRouter()

	// Discovery must work without credentials so agents can learn the auth model.
	req := httptest.NewRequest(http.MethodGet, "/api/v1/agent", nil)
	w := httptest.NewRecorder()
	router.ServeHTTP(w, req)

	if w.Code != http.StatusOK {
		t.Fatalf("expected %d, got %d", http.StatusOK, w.Code)
	}
	if ct := w.Header().Get("Content-Type"); !strings.HasPrefix(ct, "application/json") {
		t.Errorf("expected JSON content type, got %q", ct)
	}
	if cc := w.Header().Get("Cache-Control"); cc != "public, max-age=300" {
		t.Errorf("expected public cache header, got %q", cc)
	}

	var manifest model.AgentManifest
	if err := json.Unmarshal(w.Body.Bytes(), &manifest); err != nil {
		t.Fatalf("manifest is not valid JSON: %v", err)
	}
	if manifest.SchemaVersion != "1.0" {
		t.Errorf("schema_version = %q, want 1.0", manifest.SchemaVersion)
	}
	if manifest.Name == "" || manifest.Description == "" || manifest.Version == "" {
		t.Error("manifest identity fields must be populated")
	}
	if manifest.Auth.Type != "http-bearer" || manifest.Auth.Scheme != "Bearer" {
		t.Errorf("unexpected auth descriptor: %+v", manifest.Auth)
	}
	if !strings.HasSuffix(manifest.Discovery.OpenAPI, "/.well-known/openapi.yaml") {
		t.Errorf("openapi discovery link = %q", manifest.Discovery.OpenAPI)
	}
	if !strings.HasSuffix(manifest.Discovery.LLMsTxt, "/llms.txt") {
		t.Errorf("llms.txt discovery link = %q", manifest.Discovery.LLMsTxt)
	}
	if !strings.HasSuffix(manifest.Discovery.AgentCard, "/.well-known/agent-card.json") {
		t.Errorf("agent card discovery link = %q", manifest.Discovery.AgentCard)
	}

	wantPaths := map[string]bool{
		"/api/v1/health":                 false,
		"/api/v1/agent":                  false,
		"/api/v1/movies":                 false,
		"/api/v1/movies/{id}":            false,
		"/api/v1/movies/{id}/trailer":    false,
		"/api/v1/movies/search?q={term}": false,
	}
	for _, ep := range manifest.Endpoints {
		if ep.Method != http.MethodGet {
			t.Errorf("endpoint %s uses non-GET method %s; API must stay read-only", ep.Path, ep.Method)
		}
		if ep.Safety != "read-only" {
			t.Errorf("endpoint %s must be marked read-only", ep.Path)
		}
		if _, ok := wantPaths[ep.Path]; ok {
			wantPaths[ep.Path] = true
		}
	}
	for path, found := range wantPaths {
		if !found {
			t.Errorf("manifest missing endpoint %s", path)
		}
	}
}
