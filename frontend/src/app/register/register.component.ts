import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { RouterLink, Router } from '@angular/router';
import { AuthService } from '../auth.service';
import { SeoService } from '../seo.service';

@Component({
    selector: 'app-register',
    standalone: true,
    imports: [
        CommonModule,
        ReactiveFormsModule,
        RouterLink
    ],
    templateUrl: './register.component.html',
    styleUrl: './register.component.css'
})
export class RegisterComponent {
  registerForm: FormGroup;
  passwordVisible = false;

  private readonly seo = inject(SeoService);

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private router: Router
  ) {
    this.seo.setPage({
      title: 'Create Account — StreamFlow',
      description: 'Create a free StreamFlow account to access the curated movie catalog.',
      path: '/register',
      type: 'website',
    });
    this.registerForm = this.fb.group({
      name: ['', [Validators.required, Validators.minLength(2)]],
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]],
      confirmPassword: ['', [Validators.required]]
    }, { validators: this.passwordMatchValidator });
  }

  passwordMatchValidator(group: FormGroup) {
    const password = group.get('password')?.value;
    const confirmPassword = group.get('confirmPassword')?.value;
    return password === confirmPassword ? null : { mismatch: true };
  }

  togglePasswordVisibility(event: MouseEvent) {
    event.preventDefault();
    this.passwordVisible = !this.passwordVisible;
    const selectors = ['registerPassword', 'registerConfirmPassword'];
    selectors.forEach(id => {
      const input = document.getElementById(id) as HTMLInputElement;
      if (input) {
        input.type = this.passwordVisible ? 'text' : 'password';
      }
    });
  }

  onSubmit() {
    if (this.registerForm.valid) {
      // Authenticate: issue a mock bearer token and store it.
      this.authService.login('mock-jwt-token-' + Math.random().toString(36).slice(2));
      this.router.navigate(['/catalog']);
    }
  }
}
