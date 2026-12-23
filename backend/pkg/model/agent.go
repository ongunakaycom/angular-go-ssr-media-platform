package model

// Public sites used in machine-readable discovery documents. Keep these in
// sync with frontend/public/.well-known/agent-card.json and README.md.
const (
	PublicSiteURL = "https://angular-go-ssr-media.web.app"
	PublicAPIURL  = "https://backend-wheat-ten-39.vercel.app"
)

// AgentEndpoint describes a single API operation for autonomous agents.
type AgentEndpoint struct {
	Method      string `json:"method"`
	Path        string `json:"path"`
	Auth        string `json:"auth"`
	Safety      string `json:"safety"`
	Description string `json:"description"`
}

// AgentAuth describes how agents authenticate against protected endpoints.
type AgentAuth struct {
	Type        string   `json:"type"`
	Header      string   `json:"header"`
	Scheme      string   `json:"scheme"`
	RequiredFor []string `json:"required_for"`
}

// AgentDiscovery links to the other machine-readable discovery documents.
type AgentDiscovery struct {
	OpenAPI   string `json:"openapi"`
	LLMsTxt   string `json:"llms_txt"`
	AgentCard string `json:"agent_card"`
}

// AgentManifest is the public capability manifest served at GET /api/v1/agent.
// It must never contain secrets, tokens, or internal hostnames.
type AgentManifest struct {
	SchemaVersion string          `json:"schema_version"`
	Name          string          `json:"name"`
	Description   string          `json:"description"`
	Version       string          `json:"version"`
	Homepage      string          `json:"homepage"`
	Auth          AgentAuth       `json:"auth"`
	RateLimit     string          `json:"rate_limit"`
	Discovery     AgentDiscovery  `json:"discovery"`
	Endpoints     []AgentEndpoint `json:"endpoints"`
}

// DefaultAgentManifest returns the static capability manifest for the media API.
func DefaultAgentManifest() AgentManifest {
	return AgentManifest{
		SchemaVersion: "1.0",
		Name:          "StreamFlow Media API",
		Description: "Stateless, read-only Go (Gin) REST API for the StreamFlow media catalog. " +
			"Protected endpoints require a Bearer token issued by the frontend session. " +
			"All endpoints are idempotent GET reads; no agent tool mutates server state.",
		Version:  "1.0.0",
		Homepage: PublicSiteURL,
		Auth: AgentAuth{
			Type:        "http-bearer",
			Header:      "Authorization",
			Scheme:      "Bearer",
			RequiredFor: []string{"/api/v1/movies", "/api/v1/movies/{id}", "/api/v1/movies/{id}/trailer", "/api/v1/movies/search"},
		},
		RateLimit: "Token bucket per client IP: 10 requests/second sustained, burst 20.",
		Discovery: AgentDiscovery{
			OpenAPI:   PublicSiteURL + "/.well-known/openapi.yaml",
			LLMsTxt:   PublicSiteURL + "/llms.txt",
			AgentCard: PublicSiteURL + "/.well-known/agent-card.json",
		},
		Endpoints: []AgentEndpoint{
			{Method: "GET", Path: "/api/v1/health", Auth: "none", Safety: "read-only", Description: "Liveness probe returning status and service name."},
			{Method: "GET", Path: "/api/v1/agent", Auth: "none", Safety: "read-only", Description: "This capability manifest."},
			{Method: "GET", Path: "/api/v1/movies", Auth: "bearer", Safety: "read-only", Description: "List catalog movies and series."},
			{Method: "GET", Path: "/api/v1/movies/{id}", Auth: "bearer", Safety: "read-only", Description: "Get one movie by validated id (^[a-zA-Z0-9_-]{1,64}$)."},
			{Method: "GET", Path: "/api/v1/movies/{id}/trailer", Auth: "bearer", Safety: "read-only", Description: "Get the YouTube trailer key for a movie."},
			{Method: "GET", Path: "/api/v1/movies/search?q={term}", Auth: "bearer", Safety: "read-only", Description: "Search movies by title or genre (query bounded to 120 characters)."},
		},
	}
}
