package handler

import (
	"net/http"

	"angular-go-ssr-media-platform/backend/pkg/model"

	"github.com/gin-gonic/gin"
)

// AgentHandler serves machine-readable discovery for autonomous agents.
type AgentHandler struct{}

func NewAgentHandler() *AgentHandler {
	return &AgentHandler{}
}

// Manifest serves GET /api/v1/agent. The endpoint is public so that agents can
// discover authentication requirements and safety hints before touching any
// protected catalog route. It returns static data and contains no secrets.
func (h *AgentHandler) Manifest(c *gin.Context) {
	c.Header("Cache-Control", "public, max-age=300")
	c.JSON(http.StatusOK, model.DefaultAgentManifest())
}
