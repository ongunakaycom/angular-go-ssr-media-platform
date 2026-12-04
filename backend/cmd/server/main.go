package main

import (
	"log"
	"os"

	"angular-go-ssr-media-platform/backend/internal/handler"
	"angular-go-ssr-media-platform/backend/internal/service"
)

func main() {
	movieSvc := service.NewMovieService()
	h := handler.NewHandler(movieSvc)

	router := handler.SetupRoutes(h)

	port := os.Getenv("PORT")
	if port == "" {
		port = "8080"
	}

	log.Printf("Backend API starting on :%s", port)
	if err := router.Run(":" + port); err != nil {
		log.Fatal("Server failed to start:", err)
	}
}
