import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { LandingComponent } from './landing.component';

describe('LandingComponent', () => {
  let fixture: ComponentFixture<LandingComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LandingComponent],
      providers: [provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(LandingComponent);
    fixture.detectChanges();
  });

  afterEach(() => {
    document.getElementById('json-ld-website')?.remove();
  });

  it('renders WebSite JSON-LD with a SearchAction during the initial render', () => {
    const block = document.getElementById('json-ld-website');
    expect(block?.getAttribute('type')).toBe('application/ld+json');

    const data = JSON.parse(block?.textContent ?? '{}');
    expect(data['@context']).toBe('https://schema.org');
    expect(data['@type']).toBe('WebSite');
    expect(data.potentialAction['@type']).toBe('SearchAction');
    expect(data.potentialAction.target.urlTemplate).toContain('/catalog?q=');
  });

  it('does not nest a second <main> landmark inside the app shell', () => {
    expect(fixture.nativeElement.querySelector('main')).toBeNull();
    expect(fixture.nativeElement.querySelector('section.landing-hero')).toBeTruthy();
  });

  it('exposes stable agent hooks on the primary calls to action', () => {
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('[data-agent-action="landing-login-cta"]')).toBeTruthy();
    expect(compiled.querySelector('[data-agent-action="landing-register-cta"]')).toBeTruthy();
  });
});
