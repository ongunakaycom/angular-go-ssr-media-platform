import { Component, OnInit, inject } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { ActivatedRoute, Router } from '@angular/router';
import { MovieService } from '../movie.service';
import { Movie } from '../models/movie.model';
import { AuthService } from '../auth.service';
import { JsonLdService } from '../json-ld.service';
import { SeoService } from '../seo.service';

const SITE_URL = 'https://angular-go-ssr-media.web.app';
const MAX_QUERY_LENGTH = 120;

@Component({
    selector: 'app-home',
    standalone: true,
    imports: [
        MatButtonModule,
        MatCardModule,
        CommonModule,
        FormsModule,
        MatProgressSpinnerModule
    ],
    templateUrl: './home.component.html',
    styleUrls: ['./home.component.css'],
    providers: [MovieService]
})
export class HomeComponent implements OnInit {
  sections: { title: string; items: Movie[] }[] = [
    { title: 'Featured', items: [] },
    { title: 'Trending', items: [] }
  ];

  isLoading = false;
  errorMessage = '';
  /** Bound to the catalog search input. */
  searchTerm = '';
  /** Last submitted search query; empty when showing the default catalog. */
  activeQuery = '';

  private readonly jsonLd = inject(JsonLdService);
  private readonly seo = inject(SeoService);

  constructor(
    public authService: AuthService,
    private movieService: MovieService,
    private router: Router,
    private route: ActivatedRoute
  ) {}

  ngOnInit() {
    // Deep link support: /catalog?q=<term> (also the JSON-LD SearchAction target).
    const initialQuery = (this.route.snapshot.queryParamMap.get('q') ?? '')
      .trim()
      .slice(0, MAX_QUERY_LENGTH);
    this.applySeo(initialQuery);
    if (initialQuery) {
      this.searchTerm = initialQuery;
      this.runSearch(initialQuery);
    } else {
      this.fetchMovies();
    }
  }

  /** Keeps title, canonical, Open Graph and Twitter tags in sync with the query. */
  private applySeo(query: string): void {
    this.seo.setPage(
      query
        ? {
            title: `Search "${query}" — StreamFlow Catalog`,
            description: `Search results for "${query}" in the StreamFlow movie catalog.`,
            path: `/catalog?q=${encodeURIComponent(query)}`,
            type: 'website',
          }
        : {
            title: 'Movie Catalog — StreamFlow',
            description:
              'Browse featured and trending movies in the StreamFlow catalog and watch trailers.',
            path: '/catalog',
            type: 'website',
          }
    );
  }

  fetchMovies() {
    this.isLoading = true;
    this.errorMessage = '';
    this.activeQuery = '';
    this.applySeo('');

    this.movieService.listMovies().subscribe({
      next: (movies: Movie[]) => {
        const results = movies || [];
        this.sections = [
          { title: 'Featured', items: this.getSixMovies(results) },
          { title: 'Trending', items: this.getSixMovies(results) }
        ];
        this.isLoading = false;
        this.publishCatalogJsonLd();
      },
      error: () => {
        this.errorMessage = 'Failed to load movies. Please try again.';
        this.isLoading = false;
      }
    });
  }

  /** Handles both the catalog search form and the declarative WebMCP tool. */
  onSearch(): void {
    const term = (this.searchTerm ?? '').trim().slice(0, MAX_QUERY_LENGTH);
    this.searchTerm = term;
    if (!term) {
      this.fetchMovies();
      return;
    }
    this.runSearch(term);
  }

  clearSearch(): void {
    this.searchTerm = '';
    this.fetchMovies();
  }

  private runSearch(term: string): void {
    this.isLoading = true;
    this.errorMessage = '';
    this.applySeo(term);

    this.movieService.searchMovies(term).subscribe({
      next: (movies: Movie[]) => {
        this.activeQuery = term;
        this.sections = [
          { title: `Search results for “${term}”`, items: (movies || []).slice(0, 12) }
        ];
        this.isLoading = false;
        this.publishCatalogJsonLd();
      },
      error: () => {
        this.errorMessage = 'Search failed. Please try again.';
        this.isLoading = false;
      }
    });
  }

  /** Emits SSR-renderable CollectionPage + ItemList structured data. */
  private publishCatalogJsonLd(): void {
    const items = this.sections[0]?.items ?? [];
    const catalogUrl = this.activeQuery
      ? `${SITE_URL}/catalog?q=${encodeURIComponent(this.activeQuery)}`
      : `${SITE_URL}/catalog`;

    this.jsonLd.set('catalog', {
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      name: this.activeQuery
        ? `StreamFlow catalog search results for "${this.activeQuery}"`
        : 'StreamFlow movie catalog',
      url: catalogUrl,
      isPartOf: { '@type': 'WebSite', name: 'StreamFlow', url: `${SITE_URL}/` },
      mainEntity: {
        '@type': 'ItemList',
        numberOfItems: items.length,
        itemListElement: items.map((movie, index) => ({
          '@type': 'ListItem',
          position: index + 1,
          url: `${SITE_URL}/video?id=${encodeURIComponent(movie.id)}`,
          name: movie.title,
          item: {
            '@type': 'Movie',
            name: movie.title,
            description: movie.description,
            genre: movie.genre,
            datePublished: movie.release_year ? `${movie.release_year}-01-01` : undefined,
            image: movie.poster_url || undefined
          }
        }))
      }
    });
  }

  getSixMovies(movies: Movie[]): Movie[] {
    return movies.slice(0, 6);
  }

  onWatch(movie: Movie) {
    this.router.navigate(['/video'], { queryParams: { id: movie.id } });
  }

  getPosterUrl(movie: Movie): string {
    return movie.poster_url || '';
  }

  logout(): void {
    this.authService.logout();
    this.router.navigate(['/']);
  }
}
