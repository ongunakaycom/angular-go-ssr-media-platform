import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { HttpTestingController } from '@angular/common/http/testing';
import { ActivatedRoute, convertToParamMap, provideRouter } from '@angular/router';

import { VideoPlayerComponent } from './video-player.component';
import { environment } from '../../environments/environment';

const baseUrl = `${environment.apiUrl}/movies`;

function activateRoute(queryParams: Record<string, string>): ActivatedRoute {
  return {
    snapshot: {
      paramMap: convertToParamMap({}),
      queryParamMap: convertToParamMap(queryParams),
    },
  } as unknown as ActivatedRoute;
}

describe('VideoPlayerComponent', () => {
  let component: VideoPlayerComponent;
  let fixture: ComponentFixture<VideoPlayerComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [VideoPlayerComponent],
      providers: [
        provideRouter([]),
        provideHttpClient(),
        provideHttpClientTesting(),
        {
          provide: ActivatedRoute,
          useValue: {
            snapshot: {
              paramMap: convertToParamMap({}),
              queryParamMap: convertToParamMap({}),
            },
          },
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(VideoPlayerComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('stays idle when no movie id is present in the route', () => {
    expect(component.isLoading).toBe(false);
    expect(component.movie).toBeNull();
  });

  it('exposes stable agent hooks on the back control', () => {
    const backButton = fixture.nativeElement.querySelector('[data-agent-action="player-back"]');
    expect(backButton).toBeTruthy();
  });
});

describe('VideoPlayerComponent with a movie id', () => {
  let component: VideoPlayerComponent;
  let fixture: ComponentFixture<VideoPlayerComponent>;
  let httpMock: HttpTestingController;

  const movie = {
    id: 'm1',
    title: 'Inception',
    description: 'A thief who steals corporate secrets through dream-sharing technology.',
    release_year: 2010,
    genre: 'Sci-Fi',
    poster_url: 'https://image.tmdb.org/t/p/w500/poster.jpg',
    created_at: '',
    updated_at: '',
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [VideoPlayerComponent],
      providers: [
        provideRouter([]),
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: ActivatedRoute, useValue: activateRoute({ id: 'm1' }) },
      ],
    }).compileComponents();

    httpMock = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(VideoPlayerComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    httpMock.expectOne(`${baseUrl}/m1`).flush(movie);
  });

  afterEach(() => {
    // Tests that only assert on movie metadata still trigger a trailer fetch;
    // drain it safely so the HTTP mock stays balanced.
    httpMock.match(() => true).forEach((req) => req.flush({ youtube_key: '', site: '', name: '' }));
    httpMock.verify();
    fixture.destroy();
    document.getElementById('json-ld-movie')?.remove();
    document.getElementById('json-ld-video')?.remove();
    document.getElementById('canonical-link')?.remove();
  });

  it('publishes Movie JSON-LD with deterministic metadata', () => {
    const block = document.getElementById('json-ld-movie');
    expect(block?.getAttribute('type')).toBe('application/ld+json');
    const data = JSON.parse(block?.textContent ?? '{}');
    expect(data['@type']).toBe('Movie');
    expect(data.name).toBe('Inception');
    expect(data.datePublished).toBe('2010-01-01');
  });

  it('publishes movie-level SEO, Open Graph and canonical metadata', () => {
    expect(document.title).toBe('Inception — StreamFlow');
    expect(document.getElementById('canonical-link')?.getAttribute('href')).toBe(
      'https://angular-go-ssr-media.web.app/video?id=m1',
    );
    expect(
      document.head.querySelector('meta[property="og:type"]')?.getAttribute('content'),
    ).toBe('video.movie');
    expect(
      document.head.querySelector('meta[property="og:image"]')?.getAttribute('content'),
    ).toBe(movie.poster_url);
    expect(
      document.head.querySelector('meta[name="twitter:card"]')?.getAttribute('content'),
    ).toBe('summary_large_image');
  });

  it('refuses to embed a trailer whose YouTube key fails validation', () => {
    httpMock.expectOne(`${baseUrl}/m1/trailer`).flush({
      youtube_key: '../../evil.js',
      site: 'YouTube',
      name: 'Inception Trailer',
    });

    expect(component.trailerUnavailable).toBe(true);
    expect(component.trailerUrl).toBeNull();
    expect(document.getElementById('json-ld-video')).toBeNull();
  });

  it('embeds a validated trailer and publishes VideoObject JSON-LD', () => {
    httpMock.expectOne(`${baseUrl}/m1/trailer`).flush({
      youtube_key: 'YoHD9XEInc0',
      site: 'YouTube',
      name: 'Inception Trailer',
    });

    expect(component.trailerUnavailable).toBe(false);
    expect(component.trailerUrl).toBeTruthy();

    const block = document.getElementById('json-ld-video');
    const data = JSON.parse(block?.textContent ?? '{}');
    expect(data['@type']).toBe('VideoObject');
    expect(data.embedUrl).toBe('https://www.youtube.com/embed/YoHD9XEInc0');
  });
});
