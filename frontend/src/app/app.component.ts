import { Component } from '@angular/core';
import { Router, Event, NavigationEnd, RouterLink, RouterOutlet } from '@angular/router';
import { AuthService } from './auth.service';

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
    this.currentUrl = router.url;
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
