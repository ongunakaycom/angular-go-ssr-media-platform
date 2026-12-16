import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { catchError, Observable, throwError } from 'rxjs';
import { environment } from '../environments/environment';
import { Movie } from './models/movie.model';

export interface Trailer {
  youtube_key: string;
  site: string;
  name: string;
}

@Injectable({
  providedIn: 'root',
})
export class MovieService {
  /** Movie/series identifiers are opaque slugs — never free-form paths. */
  private static readonly SAFE_ID_PATTERN = /^[a-zA-Z0-9_-]{1,64}$/;
  /** Upper bound on search input forwarded to the API. */
  private static readonly MAX_QUERY_LENGTH = 120;

  private readonly baseUrl = `${environment.apiUrl}/movies`;

  constructor(private http: HttpClient) {}

  /**
   * Validates and encodes an identifier before it is interpolated into a URL.
   * Rejects path traversal (`../`), absolute URLs and encoded separators so a
   * compromised route parameter cannot redirect the request to another origin.
   */
  private static safeId(id: string): string | null {
    if (typeof id !== 'string' || !MovieService.SAFE_ID_PATTERN.test(id)) {
      return null;
    }
    return encodeURIComponent(id);
  }

  listMovies(): Observable<Movie[]> {
    return this.http.get<Movie[]>(this.baseUrl).pipe(
      catchError((error) => {
        console.error('Error listing movies:', error);
        return throwError(() => new Error('Failed to load movies.'));
      })
    );
  }

  getMovie(id: string): Observable<Movie> {
    const safeId = MovieService.safeId(id);
    if (safeId === null) {
      return throwError(() => new Error('Invalid movie identifier.'));
    }

    return this.http.get<Movie>(`${this.baseUrl}/${safeId}`).pipe(
      catchError((error) => {
        console.error('Error fetching movie:', error);
        return throwError(() => new Error('Movie not found.'));
      })
    );
  }

  searchMovies(query: string): Observable<Movie[]> {
    const term = (query ?? '').trim().slice(0, MovieService.MAX_QUERY_LENGTH);
    const params = new HttpParams().set('q', term);

    return this.http.get<Movie[]>(`${this.baseUrl}/search`, { params }).pipe(
      catchError((error) => {
        console.error('Error searching movies:', error);
        return throwError(() => new Error('Search failed.'));
      })
    );
  }

  getTrailer(id: string): Observable<Trailer> {
    const safeId = MovieService.safeId(id);
    if (safeId === null) {
      return throwError(() => new Error('Invalid movie identifier.'));
    }

    return this.http.get<Trailer>(`${this.baseUrl}/${safeId}/trailer`).pipe(
      catchError((error) => {
        console.error('Error fetching trailer:', error);
        return throwError(() => new Error('Trailer not available.'));
      })
    );
  }
}
