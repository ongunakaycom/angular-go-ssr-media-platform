package service

import (
	"errors"
	"sync"

	"angular-go-ssr-media-platform/backend/internal/model"
)

var ErrNotFound = errors.New("movie not found")

type MovieService struct {
	mu     sync.RWMutex
	movies map[string]*model.Movie
	nextID int
}

func NewMovieService() *MovieService {
	svc := &MovieService{
		movies: make(map[string]*model.Movie),
		nextID: 1,
	}
	svc.seed()
	return svc
}

func (s *MovieService) seed() {
	seedData := []struct {
		title       string
		description string
		genre       string
		year        int
	}{
		{"Inception", "A thief who steals corporate secrets through dream-sharing technology.", "Sci-Fi", 2010},
		{"The Matrix", "A computer hacker learns from mysterious rebels about the true nature of his reality.", "Sci-Fi", 1999},
		{"Interstellar", "A team of explorers travel through a wormhole in space to ensure humanity's survival.", "Sci-Fi", 2014},
	}

	for _, d := range seedData {
		id := "m" + string(rune('0'+s.nextID))
		s.nextID++
		m := model.NewMovie(id, d.title, d.description, d.genre, "", d.year)
		s.movies[id] = m
	}
}

func (s *MovieService) List() []*model.Movie {
	s.mu.RLock()
	defer s.mu.RUnlock()

	movies := make([]*model.Movie, 0, len(s.movies))
	for _, m := range s.movies {
		movies = append(movies, m)
	}
	return movies
}

func (s *MovieService) Get(id string) (*model.Movie, error) {
	s.mu.RLock()
	defer s.mu.RUnlock()

	m, ok := s.movies[id]
	if !ok {
		return nil, ErrNotFound
	}
	return m, nil
}

func (s *MovieService) Search(query string) []*model.Movie {
	s.mu.RLock()
	defer s.mu.RUnlock()

	q := lower(query)
	results := make([]*model.Movie, 0)
	for _, m := range s.movies {
		if contains(lower(m.Title), q) || contains(lower(m.Genre), q) {
			results = append(results, m)
		}
	}
	return results
}

func lower(s string) string {
	var b []byte
	for _, r := range s {
		if r >= 'A' && r <= 'Z' {
			b = append(b, byte(r+32))
		} else {
			b = append(b, byte(r))
		}
	}
	return string(b)
}

func contains(s, substr string) bool {
	if len(substr) == 0 {
		return true
	}
	if len(s) < len(substr) {
		return false
	}
	if s[:len(substr)] == substr {
		return true
	}
	return contains(s[1:], substr)
}
