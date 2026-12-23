import { Component, DestroyRef, OnInit, inject } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MovieService } from '../movie.service';
import { Movie } from '../models/movie.model';
import { JsonLdService } from '../json-ld.service';
import { SeoService } from '../seo.service';

const SITE_URL = 'https://angular-go-ssr-media.web.app';
/** YouTube video IDs are opaque 6-32 character base64url tokens. */
const SAFE_YOUTUBE_KEY = /^[a-zA-Z0-9_-]{6,32}$/;

@Component({
    selector: 'app-video-player',
    imports: [
        CommonModule,
        MatCardModule,
        MatButtonModule,
        MatIconModule,
        MatProgressSpinnerModule
    ],
    templateUrl: './video-player.component.html',
    styleUrl: './video-player.component.css'
})
export class VideoPlayerComponent implements OnInit {
  movie: Movie | null = null;
  trailerUrl: SafeResourceUrl | null = null;
  trailerUnavailable = false;
  isLoading = false;
  error = '';

  private readonly jsonLd = inject(JsonLdService);
  private readonly seo = inject(SeoService);
  private readonly destroyRef = inject(DestroyRef);

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private movieService: MovieService,
    private sanitizer: DomSanitizer
  ) {
    this.destroyRef.onDestroy(() => {
      this.jsonLd.remove('movie');
      this.jsonLd.remove('video');
    });
  }

  ngOnInit() {
    const id = this.route.snapshot.queryParamMap.get('id') || this.route.snapshot.paramMap.get('id');
    if (id) {
      this.loadMovie(id);
    }
  }

  loadMovie(id: string) {
    this.isLoading = true;
    this.error = '';
    this.trailerUnavailable = false;
    this.movieService.getMovie(id).subscribe({
      next: (movie) => {
        this.movie = movie;
        this.isLoading = false;
        this.publishMovieMetadata(movie);
        this.loadTrailer(id);
      },
      error: () => {
        this.error = 'Movie not found.';
        this.isLoading = false;
        this.seo.setPage({
          title: 'Movie not found — StreamFlow',
          description: 'The requested movie is not available in the StreamFlow catalog.',
          path: `/video?id=${encodeURIComponent(id)}`,
          type: 'video.movie',
        });
      }
    });
  }

  loadTrailer(id: string) {
    this.movieService.getTrailer(id).subscribe({
      next: (trailer) => {
        // Treat the API value as untrusted: only embed validated YouTube IDs.
        const key = typeof trailer?.youtube_key === 'string' ? trailer.youtube_key.trim() : '';
        if (!SAFE_YOUTUBE_KEY.test(key)) {
          this.trailerUnavailable = true;
          return;
        }
        this.trailerUrl = this.sanitizer.bypassSecurityTrustResourceUrl(
          `https://www.youtube.com/embed/${key}?autoplay=1&rel=0`
        );
        if (this.movie) {
          this.publishVideoJsonLd(this.movie, key);
        }
      },
      error: () => {
        this.trailerUnavailable = true;
      }
    });
  }

  goBack() {
    this.router.navigate(['/catalog']);
  }

  /** Deterministic metadata for SSR and social/agent parsers. */
  private publishMovieMetadata(movie: Movie): void {
    this.seo.setPage({
      title: `${movie.title} — StreamFlow`,
      description: movie.description || `Watch ${movie.title} on StreamFlow.`,
      path: `/video?id=${encodeURIComponent(movie.id)}`,
      type: 'video.movie',
      image: movie.poster_url || null,
    });
    this.jsonLd.set('movie', {
      '@context': 'https://schema.org',
      '@type': 'Movie',
      name: movie.title,
      description: movie.description,
      genre: movie.genre,
      ...(movie.release_year ? { datePublished: `${movie.release_year}-01-01` } : {}),
      ...(movie.poster_url ? { image: movie.poster_url } : {}),
      url: `${SITE_URL}/video?id=${encodeURIComponent(movie.id)}`
    });
  }

  private publishVideoJsonLd(movie: Movie, youtubeKey: string): void {
    this.jsonLd.set('video', {
      '@context': 'https://schema.org',
      '@type': 'VideoObject',
      name: `${movie.title} — Official Trailer`,
      description: movie.description,
      thumbnailUrl: [`https://i.ytimg.com/vi/${youtubeKey}/hqdefault.jpg`],
      uploadDate: movie.release_year ? `${movie.release_year}-01-01` : undefined,
      embedUrl: `https://www.youtube.com/embed/${youtubeKey}`,
      url: `${SITE_URL}/video?id=${encodeURIComponent(movie.id)}`
    });
  }
}
