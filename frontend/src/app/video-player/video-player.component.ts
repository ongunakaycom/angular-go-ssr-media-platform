import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MovieService } from '../movie.service';
import { Movie } from '../models/movie.model';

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

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private movieService: MovieService,
    private sanitizer: DomSanitizer
  ) {}

  ngOnInit() {
    const id = this.route.snapshot.queryParamMap.get('id') || this.route.snapshot.paramMap.get('id');
    if (id) {
      this.loadMovie(id);
    }
  }

  loadMovie(id: string) {
    this.isLoading = true;
    this.movieService.getMovie(id).subscribe({
      next: (movie) => {
        this.movie = movie;
        this.isLoading = false;
        this.loadTrailer(id);
      },
      error: () => {
        this.error = 'Movie not found.';
        this.isLoading = false;
      }
    });
  }

  loadTrailer(id: string) {
    this.movieService.getTrailer(id).subscribe({
      next: (trailer) => {
        this.trailerUrl = this.sanitizer.bypassSecurityTrustResourceUrl(
          `https://www.youtube.com/embed/${trailer.youtube_key}?autoplay=1&rel=0`
        );
      },
      error: () => {
        this.trailerUnavailable = true;
      }
    });
  }

  goBack() {
    this.router.navigate(['/catalog']);
  }
}
