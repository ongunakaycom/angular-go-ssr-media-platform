import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';

import { HomeComponent } from './home.component';
import { environment } from '../../environments/environment';

const baseUrl = `${environment.apiUrl}/movies`;

describe('HomeComponent', () => {
  let component: HomeComponent;
  let fixture: ComponentFixture<HomeComponent>;
  let httpMock: HttpTestingController;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HomeComponent],
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])],
    }).compileComponents();

    httpMock = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(HomeComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    httpMock.match(() => true).forEach((req) => req.flush([]));
  });

  afterEach(() => {
    document.getElementById('json-ld-catalog')?.remove();
    document.getElementById('canonical-link')?.remove();
    httpMock.verify();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('finishes loading after the catalog request resolves', () => {
    expect(component.isLoading).toBe(false);
    expect(component.errorMessage).toBe('');
  });

  it('searches the catalog and publishes search results as a single section', () => {
    component.searchTerm = '  Sci-Fi  ';
    component.onSearch();

    const req = httpMock.expectOne((r) => r.url === `${baseUrl}/search`);
    expect(req.request.params.get('q')).toBe('Sci-Fi');
    req.flush([
      {
        id: 'm1',
        title: 'Inception',
        description: 'Dream heist.',
        release_year: 2010,
        genre: 'Sci-Fi',
        poster_url: '',
        created_at: '',
        updated_at: '',
      },
    ]);

    expect(component.isLoading).toBe(false);
    expect(component.activeQuery).toBe('Sci-Fi');
    expect(component.sections.length).toBe(1);
    expect(component.sections[0].items[0].title).toBe('Inception');

    const jsonLd = document.getElementById('json-ld-catalog');
    expect(jsonLd?.getAttribute('type')).toBe('application/ld+json');
    const data = JSON.parse(jsonLd?.textContent ?? '{}');
    expect(data['@type']).toBe('CollectionPage');
    expect(data.mainEntity.itemListElement[0].item.name).toBe('Inception');

    expect(document.getElementById('canonical-link')?.getAttribute('href')).toBe(
      `${'https://angular-go-ssr-media.web.app'}/catalog?q=Sci-Fi`,
    );
    expect(document.title).toContain('Sci-Fi');
    expect(
      document.head.querySelector('meta[property="og:url"]')?.getAttribute('content'),
    ).toContain('/catalog?q=Sci-Fi');
  });

  it('clears the search and reloads the default catalog', () => {
    component.searchTerm = 'Matrix';
    component.onSearch();
    httpMock.expectOne((r) => r.url === `${baseUrl}/search`).flush([]);

    component.clearSearch();
    expect(component.searchTerm).toBe('');
    expect(component.activeQuery).toBe('');

    const req = httpMock.expectOne(baseUrl);
    req.flush([]);
    expect(component.sections.map((section) => section.title)).toEqual(['Featured', 'Trending']);
  });

  it('renders the declarative search form with a safe auto-submit tool name', () => {
    const form = fixture.nativeElement.querySelector('form.catalog-search') as HTMLFormElement;
    expect(form.getAttribute('toolname')).toBe('filter_media_catalog');
    expect(form.hasAttribute('toolautosubmit')).toBe(true);
    expect(form.querySelector('#catalog-search')?.getAttribute('toolparamdescription')).toBeTruthy();
  });
});
