import { DOCUMENT } from '@angular/common';
import { Injectable, inject } from '@angular/core';

/**
 * Serialises a JSON-LD object for safe embedding inside a `<script>` element.
 * Escapes HTML-significant characters so catalog text can never terminate the
 * script block (`</script>` breakout / stored XSS), even though the block is
 * `application/ld+json` and not executed as JavaScript.
 */
export function serializeJsonLd(data: unknown): string {
  return JSON.stringify(data)
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/&/g, '\\u0026')
    .replace(/\u2028/g, '\\u2028')
    .replace(/\u2029/g, '\\u2029');
}

const MANAGED_PREFIX = 'json-ld-';

/**
 * Manages deterministic JSON-LD structured data blocks in the document head.
 * Works during Angular SSR (the blocks are rendered into the first HTML
 * response) and after hydration (blocks are updated in place).
 */
@Injectable({ providedIn: 'root' })
export class JsonLdService {
  private readonly document = inject(DOCUMENT);

  /** Creates or updates the JSON-LD block for `id` (e.g. "website", "movie"). */
  set(id: string, data: Record<string, unknown>): void {
    const elementId = `${MANAGED_PREFIX}${id}`;
    let script = this.document.getElementById(elementId) as HTMLScriptElement | null;
    if (!script) {
      script = this.document.createElement('script');
      script.type = 'application/ld+json';
      script.id = elementId;
      this.document.head.appendChild(script);
    }
    script.textContent = serializeJsonLd(data);
  }

  /** Removes a single managed JSON-LD block. */
  remove(id: string): void {
    this.document.getElementById(`${MANAGED_PREFIX}${id}`)?.remove();
  }

  /** Removes all managed JSON-LD blocks (e.g. on component teardown). */
  clear(): void {
    const blocks = this.document.head.querySelectorAll(`script[id^="${MANAGED_PREFIX}"]`);
    blocks.forEach((block) => block.remove());
  }
}
