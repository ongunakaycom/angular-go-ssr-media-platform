import { Component, OnInit } from '@angular/core';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { CommonModule } from '@angular/common';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { Router } from '@angular/router';
import { MovieService } from '../movie.service';
import { Movie } from '../models/movie.model';
import { AuthService } from '../auth.service';

@Component({
    selector: 'app-home',
    standalone: true,
    imports: [
        MatToolbarModule,
        MatButtonModule,
        MatCardModule,
        CommonModule,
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

  constructor(
    public authService: AuthService,
    private movieService: MovieService,
    private router: Router
  ) {}

  ngOnInit() {
    this.fetchMovies();
  }

  fetchMovies() {
    this.isLoading = true;
    this.errorMessage = '';

    this.movieService.listMovies().subscribe({
      next: (movies: Movie[]) => {
        const results = movies || [];
        this.sections[0].items = this.getSixMovies(results);
        this.sections[1].items = this.getSixMovies(results);
        this.isLoading = false;
      },
      error: (error) => {
        console.error('Error fetching movies:', error);
        this.errorMessage = 'Failed to load movies. Please try again.';
        this.isLoading = false;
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
