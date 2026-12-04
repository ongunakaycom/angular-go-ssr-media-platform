import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { catchError, Observable, throwError } from 'rxjs';
import { environment } from '../environments/environment';
import { Movie } from './models/movie.model';

@Injectable({
  providedIn: 'root',
})
export class MovieService {
  private readonly baseUrl = `${environment.apiUrl}/movies`;

  constructor(private http: HttpClient) {}

  listMovies(): Observable<Movie[]> {
    return this.http.get<Movie[]>(this.baseUrl).pipe(
      catchError((error) => {
        console.error('Error listing movies:', error);
        return throwError(() => new Error('Failed to load movies.'));
      })
    );
  }

  getMovie(id: string): Observable<Movie> {
    return this.http.get<Movie>(`${this.baseUrl}/${id}`).pipe(
      catchError((error) => {
        console.error('Error fetching movie:', error);
        return throwError(() => new Error('Movie not found.'));
      })
    );
  }

  searchMovies(query: string): Observable<Movie[]> {
    const params = new HttpParams().set('q', query);
    return this.http.get<Movie[]>(`${this.baseUrl}/search`, { params }).pipe(
      catchError((error) => {
        console.error('Error searching movies:', error);
        return throwError(() => new Error('Search failed.'));
      })
    );
  }
}
