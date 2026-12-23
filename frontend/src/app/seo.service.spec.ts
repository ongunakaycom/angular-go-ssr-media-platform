import { TestBed } from '@angular/core/testing';

import { SeoService } from './seo.service';

function metaContent(selector: string): string | null {
  return document.head.querySelector(selector)?.getAttribute('content') ?? null;
}

describe('SeoService', () => {
  let service: SeoService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(SeoService);
  });

  afterEach(() => {
    document.getElementById('canonical-link')?.remove();
  });

  it('writes deterministic canonical, Open Graph, Twitter and crawler metadata', () => {
    service.setPage({
      title: 'Movie Catalog — StreamFlow',
      description: 'Browse the catalog.',
      path: '/catalog',
      type: 'website',
    });

    const canonical = document.getElementById('canonical-link');
    expect(canonical?.getAttribute('rel')).toBe('canonical');
    expect(canonical?.getAttribute('href')).toBe(
      'https://angular-go-ssr-media.web.app/catalog',
    );
    expect(metaContent('meta[name="description"]')).toBe('Browse the catalog.');
    expect(metaContent('meta[name="robots"]')).toContain('index, follow');
    expect(metaContent('meta[name="googlebot"]')).toContain('index, follow');
    expect(metaContent('meta[property="og:title"]')).toBe('Movie Catalog — StreamFlow');
    expect(metaContent('meta[property="og:url"]')).toBe(
      'https://angular-go-ssr-media.web.app/catalog',
    );
    expect(metaContent('meta[property="og:type"]')).toBe('website');
    expect(metaContent('meta[name="twitter:card"]')).toBe('summary');
    expect(metaContent('meta[name="twitter:title"]')).toBe('Movie Catalog — StreamFlow');
  });

  it('uses summary_large_image and publishes image tags when a poster is provided', () => {
    service.setPage({
      title: 'Inception — StreamFlow',
      description: 'A dream heist.',
      path: '/video?id=m1',
      type: 'video.movie',
      image: 'https://image.tmdb.org/t/p/w500/poster.jpg',
    });

    expect(metaContent('meta[property="og:type"]')).toBe('video.movie');
    expect(metaContent('meta[property="og:image"]')).toBe(
      'https://image.tmdb.org/t/p/w500/poster.jpg',
    );
    expect(metaContent('meta[name="twitter:image"]')).toBe(
      'https://image.tmdb.org/t/p/w500/poster.jpg',
    );
    expect(metaContent('meta[name="twitter:card"]')).toBe('summary_large_image');
    expect(document.getElementById('canonical-link')?.getAttribute('href')).toBe(
      'https://angular-go-ssr-media.web.app/video?id=m1',
    );
  });

  it('removes stale image tags on the next page without a poster', () => {
    service.setPage({
      title: 'One',
      description: 'First.',
      path: '/video?id=m1',
      image: 'https://image.tmdb.org/t/p/w500/one.jpg',
    });
    service.setPage({
      title: 'Login',
      description: 'Sign in.',
      path: '/login',
    });

    expect(document.head.querySelector('meta[property="og:image"]')).toBeNull();
    expect(document.head.querySelector('meta[name="twitter:image"]')).toBeNull();
    expect(metaContent('meta[name="twitter:card"]')).toBe('summary');
  });
});
