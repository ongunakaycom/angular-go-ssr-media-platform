.PHONY: dev test lint agent-sync agent-check docker-build docker-up docker-down clean

# Directories
FRONTEND_DIR := frontend
BACKEND_DIR := backend

dev: ## Start both stacks locally with docker compose
	docker compose up --build

test: ## Run all test suites
	cd $(FRONTEND_DIR) && npm ci && npm run agent:check && npx ng test --watch=false
	cd $(BACKEND_DIR) && go mod download && go test -race -cover ./...

lint: ## Run linters for both stacks
	cd $(FRONTEND_DIR) && npm ci && npx eslint . --max-warnings 0 && npm run agent:check
	cd $(BACKEND_DIR) && go mod download && go vet ./... && staticcheck ./...

agent-check: ## Verify agent discovery assets and OpenAPI mirror (no drift)
	cd $(FRONTEND_DIR) && npm run agent:check

agent-sync: ## Mirror backend/api/openapi.yaml into frontend/public/.well-known
	cd $(FRONTEND_DIR) && npm run agent:sync

docker-build: ## Build all container images
	docker compose build

docker-up: ## Start containers (detached)
	docker compose up -d

docker-down: ## Stop and remove containers
	docker compose down

clean: ## Remove build artifacts
	rm -rf $(FRONTEND_DIR)/dist $(FRONTEND_DIR)/.angular $(BACKEND_DIR)/server

help: ## Show this help
	@grep -E '^[a-zA-Z_-]+:.*?## .*$$' $(MAKEFILE_LIST) | sort | awk 'BEGIN {FS = ":.*?## "}; {printf "\033[36m%-20s\033[0m %s\n", $$1, $$2}'

.DEFAULT_GOAL := help
