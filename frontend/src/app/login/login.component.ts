import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { RouterLink, Router } from '@angular/router';
import { AuthService } from '../auth.service';
import { SeoService } from '../seo.service';

@Component({
    selector: 'app-login',
    standalone: true,
    imports: [
        CommonModule,
        ReactiveFormsModule,
        RouterLink
    ],
    templateUrl: './login.component.html',
    styleUrl: './login.component.css'
})
export class LoginComponent {
  loginForm: FormGroup;
  passwordVisible = false;

  private readonly seo = inject(SeoService);

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private router: Router
  ) {
    this.seo.setPage({
      title: 'Sign In — StreamFlow',
      description: 'Sign in to StreamFlow to browse the movie catalog and watch trailers.',
      path: '/login',
      type: 'website',
    });
    this.loginForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]]
    });
  }

  togglePasswordVisibility(event: MouseEvent) {
    event.preventDefault();
    this.passwordVisible = !this.passwordVisible;
    const input = document.getElementById('loginPassword') as HTMLInputElement;
    if (input) {
      input.type = this.passwordVisible ? 'text' : 'password';
    }
  }

  onSubmit() {
    if (this.loginForm.valid) {
      // Authenticate: issue a mock bearer token and store it.
      this.authService.login('mock-jwt-token-' + Math.random().toString(36).slice(2));
      this.router.navigate(['/catalog']);
    }
  }
}
