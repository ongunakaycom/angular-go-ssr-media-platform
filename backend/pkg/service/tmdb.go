package service

import (
	"encoding/json"
	"fmt"
	"io"
	"net/http"
	"net/url"
	"os"
	"strconv"
	"sync"
	"time"

	"angular-go-ssr-media-platform/backend/pkg/model"
)

const (
	tmdbBaseURL    = "https://api.themoviedb.org/3"
	tmdbPosterBase = "https://image.tmdb.org/t/p/w500"
	tmdbCacheTTL   = 10 * time.Minute
)

// tmdbClient talks to the public TMDB v3 API using the TMDB_API_KEY env var.
type tmdbClient struct {
	apiKey string
	http   *http.Client
}

func newTMDBClient() *tmdbClient {
	return &tmdbClient{
		apiKey: os.Getenv("TMDB_API_KEY"),
		http:   &http.Client{Timeout: 8 * time.Second},
	}
}

type tmdbGenre struct {
	ID   int    `json:"id"`
	Name string `json:"name"`
}

type tmdbMovie struct {
	ID          int         `json:"id"`
	Title       string      `json:"title"`
	Overview    string      `json:"overview"`
	ReleaseDate string      `json:"release_date"`
	PosterPath  string      `json:"poster_path"`
	GenreIDs    []int       `json:"genre_ids"`
	Genres      []tmdbGenre `json:"genres"`
}

type tmdbListResponse struct {
	Results []tmdbMovie `json:"results"`
}

type tmdbVideo struct {
	Key      string `json:"key"`
	Site     string `json:"site"`
	Type     string `json:"type"`
	Official bool   `json:"official"`
}

type tmdbVideosResponse struct {
	Results []tmdbVideo `json:"results"`
}

// Package-level cache shared by all serverless invocations on the instance.
var (
	cacheMu    sync.Mutex
	genreNames map[int]string
	popular    []*model.Movie
	popularAt  time.Time
)

func (c *tmdbClient) get(path string, params url.Values, out any) error {
	if params == nil {
		params = url.Values{}
	}
	params.Set("api_key", c.apiKey)
	req, err := http.NewRequest(http.MethodGet, tmdbBaseURL+path+"?"+params.Encode(), nil)
	if err != nil {
		return err
	}
	resp, err := c.http.Do(req)
	if err != nil {
		return err
	}
	defer resp.Body.Close()
	if resp.StatusCode != http.StatusOK {
		body, _ := io.ReadAll(io.LimitReader(resp.Body, 512))
		return fmt.Errorf("tmdb %s: status %d: %s", path, resp.StatusCode, body)
	}
	return json.NewDecoder(resp.Body).Decode(out)
}

// genres fetches and caches the TMDB genre id -> name map.
func (c *tmdbClient) genres() (map[int]string, error) {
	cacheMu.Lock()
	defer cacheMu.Unlock()
	if genreNames != nil {
		return genreNames, nil
	}
	var list struct {
		Genres []tmdbGenre `json:"genres"`
	}
	if err := c.get("/genre/movie/list", nil, &list); err != nil {
		return nil, err
	}
	m := make(map[int]string, len(list.Genres))
	for _, g := range list.Genres {
		m[g.ID] = g.Name
	}
	genreNames = m
	return m, nil
}

func (c *tmdbClient) toMovie(t tmdbMovie) *model.Movie {
	genre := ""
	if len(t.Genres) > 0 {
		genre = t.Genres[0].Name
	} else if names, err := c.genres(); err == nil && len(t.GenreIDs) > 0 {
		genre = names[t.GenreIDs[0]]
	}
	year := 0
	if len(t.ReleaseDate) >= 4 {
		year, _ = strconv.Atoi(t.ReleaseDate[:4])
	}
	poster := ""
	if t.PosterPath != "" {
		poster = tmdbPosterBase + t.PosterPath
	}
	return model.NewMovie(strconv.Itoa(t.ID), t.Title, t.Overview, genre, poster, year)
}

// popular returns trending movies, cached for tmdbCacheTTL.
func (c *tmdbClient) popular() ([]*model.Movie, error) {
	cacheMu.Lock()
	if popular != nil && time.Since(popularAt) < tmdbCacheTTL {
		defer cacheMu.Unlock()
		return popular, nil
	}
	cacheMu.Unlock()

	var list tmdbListResponse
	if err := c.get("/movie/popular", url.Values{"page": {"1"}}, &list); err != nil {
		return nil, err
	}
	movies := make([]*model.Movie, 0, len(list.Results))
	for _, t := range list.Results {
		movies = append(movies, c.toMovie(t))
	}

	cacheMu.Lock()
	popular, popularAt = movies, time.Now()
	cacheMu.Unlock()
	return movies, nil
}

func (c *tmdbClient) search(query string) ([]*model.Movie, error) {
	var list tmdbListResponse
	if err := c.get("/search/movie", url.Values{"query": {query}}, &list); err != nil {
		return nil, err
	}
	movies := make([]*model.Movie, 0, len(list.Results))
	for _, t := range list.Results {
		movies = append(movies, c.toMovie(t))
	}
	return movies, nil
}

func (c *tmdbClient) movie(id string) (*model.Movie, error) {
	if _, err := strconv.Atoi(id); err != nil {
		return nil, ErrNotFound
	}
	var t tmdbMovie
	if err := c.get("/movie/"+url.PathEscape(id), nil, &t); err != nil {
		return nil, err
	}
	return c.toMovie(t), nil
}

// trailer picks the best YouTube trailer for a movie.
func (c *tmdbClient) trailer(id string) (*model.TrailerResponse, error) {
	if _, err := strconv.Atoi(id); err != nil {
		return nil, ErrNotFound
	}
	var vids tmdbVideosResponse
	if err := c.get("/movie/"+url.PathEscape(id)+"/videos", nil, &vids); err != nil {
		return nil, err
	}
	var fallback *tmdbVideo
	for i := range vids.Results {
		v := &vids.Results[i]
		if v.Site != "YouTube" {
			continue
		}
		if v.Type == "Trailer" {
			if v.Official {
				return &model.TrailerResponse{YouTubeKey: v.Key, Site: v.Site, Name: v.Type}, nil
			}
			if fallback == nil {
				fallback = v
			}
		} else if fallback == nil && v.Type == "Teaser" {
			fallback = v
		}
	}
	if fallback == nil {
		return nil, ErrNotFound
	}
	return &model.TrailerResponse{YouTubeKey: fallback.Key, Site: fallback.Site, Name: fallback.Type}, nil
}
