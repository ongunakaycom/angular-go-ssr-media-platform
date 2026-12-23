import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { JsonLdService } from '../json-ld.service';
import { SeoService } from '../seo.service';

const SITE_URL = 'https://angular-go-ssr-media.web.app';

@Component({
  selector: 'app-landing',
  standalone: true,
  imports: [CommonModule, RouterLink, MatButtonModule, MatCardModule, MatIconModule],
  template: `
    <div class="landing-container">
      <section class="landing-hero" aria-labelledby="landing-title">
        <div class="hero-content">
          <span class="badge">Next-Gen SSR Media Platform</span>
          <h1 id="landing-title">Cinematic Experiences, Delivered Instantly</h1>
          <p>
            Explore high-performance Angular SSR streaming powered by a robust Go backend and TMDB integration. 
            Sign in to access your exclusive movie catalog, trailers, and secure playback.
          </p>
          <div class="cta-actions">
            <a mat-flat-button color="primary" routerLink="/login" class="cta-primary" data-agent-action="landing-login-cta">
              <mat-icon aria-hidden="true">play_arrow</mat-icon> Explore Catalog
            </a>
            <a mat-stroked-button routerLink="/register" class="cta-secondary" data-agent-action="landing-register-cta">Create Free Account</a>
          </div>
        </div>

        <div class="hero-grid-preview">
          <div class="preview-card">
            <div class="card-glow"></div>
            <mat-icon class="preview-icon" aria-hidden="true">movie</mat-icon>
            <h3>Curated Catalog</h3>
            <p>Trending and featured titles with lightning-fast SSR rendering.</p>
          </div>
          <div class="preview-card">
            <div class="card-glow"></div>
            <mat-icon class="preview-icon" aria-hidden="true">bolt</mat-icon>
            <h3>Go Microservices</h3>
            <p>Blazing fast REST API with secure token authentication and rate limiting.</p>
          </div>
        </div>
      </section>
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
      background: #4f46e5 !important;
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
export class LandingComponent {
  private readonly jsonLd = inject(JsonLdService);
  private readonly seo = inject(SeoService);

  constructor() {
    this.seo.setPage({
      title: 'StreamFlow — Angular 22 SSR & Go Media Platform',
      description:
        'StreamFlow is a server-rendered media discovery platform: browse a curated movie catalog, watch trailers, and explore via AI agents.',
      path: '/',
      type: 'website',
    });
    // Rendered during SSR so HTTP agents and crawlers can parse the site entity
    // and its catalog search action from the first HTML response.
    this.jsonLd.set('website', {
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      name: 'StreamFlow',
      url: `${SITE_URL}/`,
      description: 'Server-rendered media discovery platform with a curated movie catalog and trailers.',
      potentialAction: {
        '@type': 'SearchAction',
        target: {
          '@type': 'EntryPoint',
          urlTemplate: `${SITE_URL}/catalog?q={search_term_string}`,
        },
        'query-input': 'required name=search_term_string',
      },
      publisher: {
        '@type': 'Organization',
        name: 'Ongun Akay',
        url: 'https://ongunakay.com',
      },
    });
    // GEO: advertise the read-only HTTP API contract to generative engines.
    this.jsonLd.set('api', {
      '@context': 'https://schema.org',
      '@type': 'WebAPI',
      name: 'StreamFlow Media API',
      description: 'Stateless, read-only REST API for the StreamFlow movie catalog.',
      documentation: `${SITE_URL}/.well-known/openapi.yaml`,
      url: 'https://backend-wheat-ten-39.vercel.app/api/v1/agent',
      provider: {
        '@type': 'Organization',
        name: 'Ongun Akay',
        url: 'https://ongunakay.com',
      },
    });
  }
}
