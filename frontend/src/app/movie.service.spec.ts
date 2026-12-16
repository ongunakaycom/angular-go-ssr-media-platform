import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';

import { MovieService } from './movie.service';
import { environment } from '../environments/environment';

describe('MovieService', () => {
  let service: MovieService;
  let httpMock: HttpTestingController;

  const baseUrl = `${environment.apiUrl}/movies`;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(MovieService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('requests a movie by validated id', () => {
    service.getMovie('m1').subscribe();

    const req = httpMock.expectOne(`${baseUrl}/m1`);
    expect(req.request.method).toBe('GET');
    req.flush({});
  });

  it('rejects traversal and absolute-URL identifiers without issuing a request', () => {
    for (const bad of ['../admin', 'https://evil.example/x', 'a/b', '', 'm1?x=1']) {
      let errored = false;
      service.getMovie(bad).subscribe({ error: () => (errored = true) });
      expect(errored).toBeTrue();
    }

    httpMock.expectNone(() => true);
  });

  it('rejects invalid ids for trailer requests', () => {
    let errored = false;
    service.getTrailer('../../etc/passwd').subscribe({ error: () => (errored = true) });

    expect(errored).toBeTrue();
    httpMock.expectNone(() => true);
  });

  it('sends the search term as a query parameter, trimmed and bounded', () => {
    const longQuery = '  ' + 'a'.repeat(500) + '  ';

    service.searchMovies(longQuery).subscribe();

    const req = httpMock.expectOne((r) => r.url === `${baseUrl}/search`);
    expect(req.request.params.get('q')?.length).toBe(120);
    expect(req.request.params.get('q')).toBe('a'.repeat(120));
    req.flush([]);
  });
});
