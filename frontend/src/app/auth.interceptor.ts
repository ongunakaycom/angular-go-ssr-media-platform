import { inject } from '@angular/core';
import { HttpEvent, HttpHandlerFn, HttpRequest } from '@angular/common/http';
import { Observable, catchError } from 'rxjs';
import { Router } from '@angular/router';
import { AuthService } from './auth.service';
import { environment } from '../environments/environment';

/**
 * AuthInterceptor attaches the current bearer token to requests targeting
 * the configured apiUrl and handles 401 responses by clearing the session
 * and redirecting to /login.
 */
export function authInterceptor(req: HttpRequest<unknown>, next: HttpHandlerFn): Observable<HttpEvent<unknown>> {
  const authService = inject(AuthService);
  const router = inject(Router);

  const token = authService.getToken();
  let headers = req.headers;

  // Attach Authorization header only for requests to our API base URL.
  if (token && req.url.includes(environment.apiUrl)) {
    headers = headers.set('Authorization', `Bearer ${token}`);
  }

  const authReq = req.clone({ headers });

  return next(authReq).pipe(
    catchError((error) => {
      if (error.status === 401) {
        // Token expired or invalid: clear session and route to login.
        authService.logout();
        router.navigate(['/login']);
      }
      throw error;
    })
  );
}
