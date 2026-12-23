import { Component, DestroyRef, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Router, Event, NavigationEnd, RouterLink, RouterOutlet } from '@angular/router';
import { AuthService } from './auth.service';
import { WebMcpService } from './web-mcp.service';

@Component({
    selector: 'app-root',
    standalone: true,
    imports: [RouterLink, RouterOutlet],
    templateUrl: './app.component.html',
    styleUrl: './app.component.css'
})
export class AppComponent {
  title = 'StreamFlow';
  currentUrl = '/';

  constructor(public authService: AuthService, private router: Router) {
    // Expose WebMCP tools only while the browser session is signed in, and
    // unregister them immediately on sign-out. SSR-safe no-op elsewhere.
    const webMcp = inject(WebMcpService);
    const destroyRef = inject(DestroyRef);
    this.authService.isAuthenticated$
      .pipe(takeUntilDestroyed(destroyRef))
      .subscribe((isAuthenticated) => webMcp.initCatalogTools(isAuthenticated));

    router.events.subscribe((event: Event) => {
      if (event instanceof NavigationEnd) {
        this.currentUrl = router.url;
      }
    });
  }

  isAuthenticated(): boolean {
    return this.authService.isAuthenticated();
  }

  isLoginPage(): boolean {
    return this.currentUrl === '/login';
  }

  isRegisterPage(): boolean {
    return this.currentUrl === '/register';
  }

  logout(): void {
    this.authService.logout();
    this.router.navigate(['/']);
  }
}
