package service

import (
	"errors"
	"sync"

	"angular-go-ssr-media-platform/backend/pkg/model"
)

var ErrNotFound = errors.New("movie not found")

// MovieService serves movies from TMDB when TMDB_API_KEY is set, and falls
// back to the in-memory seed catalog when TMDB is unavailable or unset.
type MovieService struct {
	mu     sync.RWMutex
	movies map[string]*model.Movie
	tmdb   *tmdbClient
}

func NewMovieService() *MovieService {
	svc := &MovieService{
		movies: make(map[string]*model.Movie),
	}
	if c := newTMDBClient(); c.apiKey != "" {
		svc.tmdb = c
	} else {
		svc.seed()
	}
	return svc
}

func (s *MovieService) seed() {
	seedData := []struct {
		id          string
		title       string
		description string
		genre       string
		posterURL   string
		year        int
	}{
		{"m1", "Inception", "A thief who steals corporate secrets through dream-sharing technology.", "Sci-Fi", "https://image.tmdb.org/t/p/w500/8ZTVqvKDQ8emSGUEMjsS4yHAwrp.jpg", 2010},
		{"m2", "The Matrix", "A computer hacker learns from mysterious rebels about the true nature of his reality.", "Sci-Fi", "https://image.tmdb.org/t/p/w500/tlm8UkiQsitc8rSuIAscQDCnP8d.jpg", 1999},
		{"m3", "Interstellar", "A team of explorers travel through a wormhole in space to ensure humanity's survival.", "Sci-Fi", "https://image.tmdb.org/t/p/w500/gEU2QniE6E77NI6lCU6MxlNBvIx.jpg", 2014},
	}

	for _, d := range seedData {
		m := model.NewMovie(d.id, d.title, d.description, d.genre, d.posterURL, d.year)
		s.movies[d.id] = m
	}
}

func (s *MovieService) List() []*model.Movie {
	if s.tmdb != nil {
		if movies, err := s.tmdb.popular(); err == nil {
			return movies
		}
	}
	s.mu.RLock()
	defer s.mu.RUnlock()

	movies := make([]*model.Movie, 0, len(s.movies))
	for _, m := range s.movies {
		movies = append(movies, m)
	}
	return movies
}

func (s *MovieService) Get(id string) (*model.Movie, error) {
	if s.tmdb != nil {
		if m, err := s.tmdb.movie(id); err == nil {
			return m, nil
		}
	}
	s.mu.RLock()
	defer s.mu.RUnlock()

	m, ok := s.movies[id]
	if !ok {
		return nil, ErrNotFound
	}
	return m, nil
}

func (s *MovieService) Search(query string) []*model.Movie {
	if s.tmdb != nil {
		if results, err := s.tmdb.search(query); err == nil {
			return results
		}
	}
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

// Trailer returns the YouTube trailer key for a movie (TMDB mode only).
func (s *MovieService) Trailer(id string) (*model.TrailerResponse, error) {
	if s.tmdb == nil {
		return nil, ErrNotFound
	}
	return s.tmdb.trailer(id)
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
