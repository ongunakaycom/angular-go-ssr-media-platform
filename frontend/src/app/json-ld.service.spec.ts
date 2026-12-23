import { TestBed } from '@angular/core/testing';
import { JsonLdService, serializeJsonLd } from './json-ld.service';

describe('serializeJsonLd', () => {
  it('escapes characters that could terminate a script block', () => {
    const serialized = serializeJsonLd({
      name: '</script><img src=x onerror=alert(1)>&\u2028\u2029',
    });

    expect(serialized).not.toContain('</script>');
    expect(serialized).toContain('\\u003c/script\\u003e');
    expect(serialized).toContain('\\u003e');
    expect(serialized).toContain('\\u0026');
    expect(serialized).not.toContain('\u2028');
    expect(serialized).not.toContain('\u2029');
    // Escaping is lossless for JSON consumers.
    expect(JSON.parse(serialized)).toEqual({
      name: '</script><img src=x onerror=alert(1)>&\u2028\u2029',
    });
  });
});

describe('JsonLdService', () => {
  let service: JsonLdService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(JsonLdService);
  });

  afterEach(() => {
    service.clear();
  });

  it('creates an application/ld+json block and updates it in place', () => {
    service.set('movie', { '@type': 'Movie', name: 'Inception' });

    const block = document.getElementById('json-ld-movie') as HTMLScriptElement | null;
    expect(block).toBeTruthy();
    expect(block?.type).toBe('application/ld+json');
    expect(block?.parentElement).toBe(document.head);
    expect(JSON.parse(block?.textContent ?? '{}')).toEqual({ '@type': 'Movie', name: 'Inception' });

    service.set('movie', { '@type': 'Movie', name: 'The Matrix' });

    expect(document.querySelectorAll('#json-ld-movie').length).toBe(1);
    expect(JSON.parse(block?.textContent ?? '{}').name).toBe('The Matrix');
  });

  it('removes a single managed block and clears only managed blocks', () => {
    const unrelated = document.createElement('script');
    unrelated.type = 'application/ld+json';
    unrelated.textContent = '{"@type":"Organization"}';
    document.head.appendChild(unrelated);

    service.set('movie', { '@type': 'Movie' });
    service.set('video', { '@type': 'VideoObject' });
    service.remove('movie');

    expect(document.getElementById('json-ld-movie')).toBeNull();
    expect(document.getElementById('json-ld-video')).toBeTruthy();

    service.clear();
    expect(document.getElementById('json-ld-video')).toBeNull();
    expect(unrelated.isConnected).toBe(true);
    unrelated.remove();
  });
});
