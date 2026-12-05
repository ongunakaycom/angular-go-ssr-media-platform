package model

import "time"

// Movie represents a media catalog entry.
type Movie struct {
	ID          string    `json:"id" validate:"required"`
	Title       string    `json:"title" validate:"required,min=1,max=200"`
	Description string    `json:"description" validate:"max=2000"`
	ReleaseYear int       `json:"release_year" validate:"gte=1900,lte=2100"`
	Genre       string    `json:"genre" validate:"required,min=1,max=50"`
	PosterURL   string    `json:"poster_url" validate:"url,max=500"`
	CreatedAt   time.Time `json:"created_at"`
	UpdatedAt   time.Time `json:"updated_at"`
}

// TrailerResponse identifies the playable trailer of a movie on YouTube.
type TrailerResponse struct {
	YouTubeKey string `json:"youtube_key"`
	Site       string `json:"site"`
	Name       string `json:"name"`
}

// HealthResponse represents a health check response.
type HealthResponse struct {
	Status  string `json:"status"`
	Service string `json:"service"`
}

// NewMovie creates a Movie with timestamps set.
func NewMovie(id, title, description, genre, posterURL string, releaseYear int) *Movie {
	now := time.Now().UTC()
	return &Movie{
		ID:          id,
		Title:       title,
		Description: description,
		ReleaseYear: releaseYear,
		Genre:       genre,
		PosterURL:   posterURL,
		CreatedAt:   now,
		UpdatedAt:   now,
	}
}
