import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-landing',
  standalone: true,
  imports: [CommonModule, RouterLink, MatButtonModule, MatCardModule, MatIconModule],
  template: `
    <div class="landing-container">
      <header class="landing-header">
        <div class="logo">StreamFlow SSR</div>
        <div class="nav-actions">
          <a mat-stroked-button routerLink="/login" class="nav-btn">Sign In</a>
          <a mat-flat-button color="primary" routerLink="/register" class="nav-btn">Get Started</a>
        </div>
      </header>

      <main class="landing-hero">
        <div class="hero-content">
          <span class="badge">Next-Gen SSR Media Platform</span>
          <h1>Cinematic Experiences, Delivered Instantly</h1>
          <p>
            Explore high-performance Angular SSR streaming powered by a robust Go backend and TMDB integration. 
            Sign in to access your exclusive movie catalog, trailers, and secure playback.
          </p>
          <div class="cta-actions">
            <a mat-flat-button color="primary" routerLink="/login" class="cta-primary">
              <mat-icon>play_arrow</mat-icon> Start Watching
            </a>
            <a mat-stroked-button routerLink="/register" class="cta-secondary">Create Account</a>
          </div>
        </div>

        <div class="hero-grid-preview">
          <div class="preview-card">
            <div class="card-glow"></div>
            <mat-icon class="preview-icon">movie</mat-icon>
            <h3>Curated Catalog</h3>
            <p>Trending and featured titles with lightning-fast SSR rendering.</p>
          </div>
          <div class="preview-card">
            <div class="card-glow"></div>
            <mat-icon class="preview-icon">bolt</mat-icon>
            <h3>Go Microservices</h3>
            <p>Blazing fast REST API with secure token authentication and rate limiting.</p>
          </div>
        </div>
      </main>
    </div>
  `,
  styles: [`
    .landing-container {
      min-height: 100vh;
      background: #090a0f;
      color: #f3f4f6;
      font-family: system-ui, -apple-system, sans-serif;
      display: flex;
      flex-direction: column;
      padding: 0 clamp(1rem, 5vw, 4rem);
    }
    .landing-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 2rem 0;
      border-bottom: 1px solid rgba(255, 255, 255, 0.08);
    }
    .logo {
      font-size: 1.5rem;
      font-weight: 700;
      letter-spacing: -0.025em;
      background: linear-gradient(135deg, #6366f1 0%, #a855f7 100%);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
    }
    .nav-actions {
      display: flex;
      gap: 1rem;
    }
    .nav-btn {
      border-color: rgba(255, 255, 255, 0.15) !important;
      color: #f3f4f6 !important;
    }
    .landing-hero {
      flex: 1;
      display: grid;
      grid-template-columns: 1fr;
      gap: 3rem;
      align-items: center;
      padding: 4rem 0;
    }
    @media (min-width: 900px) {
      .landing-hero {
        grid-template-columns: 1.2fr 1fr;
      }
    }
    .hero-content {
      display: flex;
      flex-direction: column;
      gap: 1.5rem;
    }
    .badge {
      align-self: flex-start;
      padding: 0.35rem 0.85rem;
      background: rgba(99, 102, 241, 0.12);
      border: 1px solid rgba(99, 102, 241, 0.3);
      color: #818cf8;
      border-radius: 9999px;
      font-size: 0.875rem;
      font-weight: 500;
    }
    h1 {
      font-size: clamp(2.5rem, 5vw, 4rem);
      font-weight: 800;
      line-height: 1.1;
      letter-spacing: -0.03em;
      margin: 0;
    }
    p {
      color: #9ca3af;
      font-size: clamp(1rem, 1.5vw, 1.15rem);
      line-height: 1.6;
      margin: 0;
    }
    .cta-actions {
      display: flex;
      gap: 1rem;
      margin-top: 1rem;
    }
    .cta-primary {
      background: #6366f1 !important;
      color: white !important;
      font-weight: 600;
      padding: 0.75rem 1.5rem !important;
      display: flex;
      align-items: center;
      gap: 0.5rem;
    }
    .cta-secondary {
      border-color: rgba(255, 255, 255, 0.2) !important;
      color: #f3f4f6 !important;
      font-weight: 600;
      padding: 0.75rem 1.5rem !important;
    }
    .hero-grid-preview {
      display: grid;
      grid-template-columns: 1fr;
      gap: 1.5rem;
    }
    .preview-card {
      background: rgba(17, 24, 39, 0.6);
      border: 1px solid rgba(255, 255, 255, 0.08);
      border-radius: 1rem;
      padding: 2rem;
      position: relative;
      overflow: hidden;
      transition: border-color 0.2s ease;
    }
    .preview-card:hover {
      border-color: rgba(99, 102, 241, 0.4);
    }
    .preview-icon {
      font-size: 2.5rem;
      width: 2.5rem;
      height: 2.5rem;
      color: #818cf8;
      margin-bottom: 1rem;
    }
    .preview-card h3 {
      font-size: 1.25rem;
      font-weight: 600;
      margin: 0 0 0.5rem 0;
    }
    .preview-card p {
      font-size: 0.95rem;
      color: #9ca3af;
      margin: 0;
    }
  `]
})
export class LandingComponent {}
