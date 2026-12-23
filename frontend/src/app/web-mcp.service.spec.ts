import { PLATFORM_ID } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { Router, provideRouter } from '@angular/router';

import { ModelContextApi, WebMcpService, WebMcpTool } from './web-mcp.service';
import { environment } from '../environments/environment';

function createMockModelContext(): { api: ModelContextApi; tools: Map<string, WebMcpTool> } {
  const tools = new Map<string, WebMcpTool>();
  const api: ModelContextApi = {
    registerTool: (tool) => tools.set(tool.name, tool),
    unregisterTool: (name) => {
      tools.delete(name);
    },
  };
  return { api, tools };
}

function installModelContext(api: ModelContextApi): void {
  Object.defineProperty(navigator, 'modelContext', { configurable: true, value: api });
}

describe('WebMcpService', () => {
  let service: WebMcpService;
  let httpMock: HttpTestingController;
  let router: Router;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(WebMcpService);
    httpMock = TestBed.inject(HttpTestingController);
    router = TestBed.inject(Router);
  });

  afterEach(() => {
    service.clearAll();
    Reflect.deleteProperty(navigator, 'modelContext');
    httpMock.verify();
  });

  it('degrades to a no-op when navigator.modelContext is unavailable', () => {
    expect(() => service.initCatalogTools(true)).not.toThrow();
    httpMock.expectNone(() => true);
  });

  it('registers public and protected tools only when authenticated, and unregisters on sign-out', () => {
    const { api, tools } = createMockModelContext();
    installModelContext(api);

    service.initCatalogTools(true);
    expect([...tools.keys()].sort()).toEqual([
      'get_movie_details',
      'navigate_platform',
      'open_movie_player',
      'search_movies',
    ]);

    service.initCatalogTools(false);
    expect([...tools.keys()]).toEqual(['navigate_platform']);
  });

  it('supports the provideContext() fallback API', () => {
    let provided: WebMcpTool[] = [];
    const api: ModelContextApi = {
      provideContext: (context) => {
        provided = context.tools;
      },
    };
    installModelContext(api);

    service.initCatalogTools(true);
    expect(provided.map((tool) => tool.name)).toContain('search_movies');

    service.initCatalogTools(false);
    expect(provided.map((tool) => tool.name)).toEqual(['navigate_platform']);
  });

  it('clearAll unregisters every tool it registered', () => {
    const { api, tools } = createMockModelContext();
    installModelContext(api);

    service.initCatalogTools(true);
    expect(tools.size).toBe(4);

    service.clearAll();
    expect(tools.size).toBe(0);
  });

  it('navigate_platform enforces the route allowlist', async () => {
    const { api, tools } = createMockModelContext();
    installModelContext(api);
    const navigateSpy = vi.spyOn(router, 'navigateByUrl').mockResolvedValue(true);

    service.initCatalogTools(false);
    const tool = tools.get('navigate_platform')!;

    const rejected = await tool.execute({ route: 'https://evil.example/phish' });
    expect(rejected.isError).toBe(true);
    expect(navigateSpy).not.toHaveBeenCalled();

    const accepted = await tool.execute({ route: '/catalog' });
    expect(accepted.isError).toBeUndefined();
    expect(navigateSpy).toHaveBeenCalledWith('/catalog');
  });

  it('search_movies trims and bounds the query, then returns JSON results', async () => {
    const { api, tools } = createMockModelContext();
    installModelContext(api);
    service.initCatalogTools(true);
    const tool = tools.get('search_movies')!;

    const empty = await tool.execute({ query: '   ' });
    expect(empty.isError).toBe(true);

    const pending = tool.execute({ query: '  ' + 'a'.repeat(500) });
    const req = httpMock.expectOne((r) => r.url === `${environment.apiUrl}/movies/search`);
    expect(req.request.params.get('q')).toBe('a'.repeat(120));
    req.flush([{ id: 'm1', title: 'Inception' }]);

    const result = await pending;
    expect(result.isError).toBeUndefined();
    expect(result.content[0].text).toContain('Inception');
  });

  it('get_movie_details rejects invalid identifiers without issuing a request', async () => {
    const { api, tools } = createMockModelContext();
    installModelContext(api);
    service.initCatalogTools(true);
    const tool = tools.get('get_movie_details')!;

    for (const movieId of ['../admin', 'https://evil.example/x', 'm1?x=1', '']) {
      const result = await tool.execute({ movieId });
      expect(result.isError).toBe(true);
    }
    httpMock.expectNone(() => true);
  });

  it('get_movie_details fetches a valid movie id', async () => {
    const { api, tools } = createMockModelContext();
    installModelContext(api);
    service.initCatalogTools(true);
    const tool = tools.get('get_movie_details')!;

    const pending = tool.execute({ movieId: 'm1' });
    const req = httpMock.expectOne(`${environment.apiUrl}/movies/m1`);
    req.flush({ id: 'm1', title: 'Inception' });

    const result = await pending;
    expect(result.isError).toBeUndefined();
    expect(result.content[0].text).toContain('Inception');
  });

  it('open_movie_player validates movie IDs and navigates via the ?id= route contract', async () => {
    const { api, tools } = createMockModelContext();
    installModelContext(api);
    const navigateSpy = vi.spyOn(router, 'navigate').mockResolvedValue(true);

    service.initCatalogTools(true);
    const tool = tools.get('open_movie_player')!;

    const rejected = await tool.execute({ movieId: '../admin' });
    expect(rejected.isError).toBe(true);
    expect(navigateSpy).not.toHaveBeenCalled();

    const accepted = await tool.execute({ movieId: 'm1' });
    expect(accepted.isError).toBeUndefined();
    expect(navigateSpy).toHaveBeenCalledWith(['/video'], { queryParams: { id: 'm1' } });
  });
});

describe('WebMcpService (server platform)', () => {
  afterEach(() => {
    Reflect.deleteProperty(navigator, 'modelContext');
  });

  it('never registers browser tools during SSR', () => {
    const { api, tools } = createMockModelContext();
    installModelContext(api);

    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: PLATFORM_ID, useValue: 'server' },
      ],
    });
    const service = TestBed.inject(WebMcpService);

    service.initCatalogTools(true);
    expect(tools.size).toBe(0);
  });
});
