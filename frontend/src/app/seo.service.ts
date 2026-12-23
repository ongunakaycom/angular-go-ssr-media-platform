import { DOCUMENT } from '@angular/common';
import { Injectable, inject } from '@angular/core';
import { Meta, Title } from '@angular/platform-browser';

export const SITE_URL = 'https://angular-go-ssr-media.web.app';
export const SITE_NAME = 'StreamFlow';

/** SEO / Open Graph / GEO metadata for a single public page. */
export interface SeoPage {
  title: string;
  description: string;
  /** Root-relative path, e.g. "/", "/catalog", "/video?id=m1". */
  path: string;
  /** Open Graph object type. Defaults to "website". */
  type?: 'website' | 'video.movie' | 'article';
  /** Optional absolute image URL (poster) for rich social / AI previews. */
  image?: string | null;
}

/**
 * Deterministic SEO, social (Open Graph / Twitter) and GEO (generative engine /
 * agent discovery) metadata. Uses Angular's Meta/Title services plus a managed
 * canonical link so every route renders complete head metadata during SSR.
 */
@Injectable({ providedIn: 'root' })
export class SeoService {
  private readonly title = inject(Title);
  private readonly meta = inject(Meta);
  private readonly document = inject(DOCUMENT);

  setPage(page: SeoPage): void {
    const path = page.path.startsWith('/') ? page.path : `/${page.path}`;
    const url = `${SITE_URL}${path}`;
    const image = page.image ?? null;

    this.title.setTitle(page.title);
    this.document.documentElement.lang = 'en';

    // Core SEO.
    this.meta.updateTag({ name: 'description', content: page.description });
    this.meta.updateTag({
      name: 'robots',
      content: 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1',
    });
    this.meta.updateTag({
      name: 'googlebot',
      content: 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1',
    });
    this.meta.updateTag({ name: 'bingbot', content: 'index, follow' });

    // Open Graph.
    this.meta.updateTag({ property: 'og:site_name', content: SITE_NAME });
    this.meta.updateTag({ property: 'og:locale', content: 'en_US' });
    this.meta.updateTag({ property: 'og:type', content: page.type ?? 'website' });
    this.meta.updateTag({ property: 'og:title', content: page.title });
    this.meta.updateTag({ property: 'og:description', content: page.description });
    this.meta.updateTag({ property: 'og:url', content: url });

    // Twitter / X card.
    this.meta.updateTag({
      name: 'twitter:card',
      content: image ? 'summary_large_image' : 'summary',
    });
    this.meta.updateTag({ name: 'twitter:title', content: page.title });
    this.meta.updateTag({ name: 'twitter:description', content: page.description });

    if (image) {
      this.meta.updateTag({ property: 'og:image', content: image });
      this.meta.updateTag({ name: 'twitter:image', content: image });
    } else {
      this.meta.removeTag('property="og:image"');
      this.meta.removeTag('name="twitter:image"');
    }

    this.setCanonical(url);
  }

  private setCanonical(url: string): void {
    let link = this.document.getElementById('canonical-link') as HTMLLinkElement | null;
    if (!link) {
      link = this.document.createElement('link');
      link.id = 'canonical-link';
      link.rel = 'canonical';
      this.document.head.appendChild(link);
    }
    link.setAttribute('href', url);
  }
}
