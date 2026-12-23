import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { AppComponent } from './app.component';
import { of } from 'rxjs';
import { AuthService } from './auth.service';

describe('AppComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AppComponent],
      providers: [provideRouter([])]
    }).compileComponents();
  });

  it('should create the app', () => {
    const fixture = TestBed.createComponent(AppComponent);
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('should have the StreamFlow title', () => {
    const fixture = TestBed.createComponent(AppComponent);
    expect(fixture.componentInstance.title).toEqual('StreamFlow');
  });

  it('renders the unified StreamFlow brand and no legacy brand text', () => {
    const fixture = TestBed.createComponent(AppComponent);
    fixture.detectChanges();
    const compiled = fixture.nativeElement as HTMLElement;

    expect(compiled.textContent).toContain('StreamFlow');
    expect(compiled.textContent).not.toContain('Angular Go SSR Platform');
  });

  it('renders exactly one header element', () => {
    const fixture = TestBed.createComponent(AppComponent);
    fixture.detectChanges();
    const compiled = fixture.nativeElement as HTMLElement;

    expect(compiled.querySelectorAll('header').length).toBe(1);
  });

  it('shows Sign In and Get Started once when unauthenticated on public routes', () => {
    const fixture = TestBed.createComponent(AppComponent);
    fixture.componentInstance.currentUrl = '/';
    fixture.detectChanges();
    const compiled = fixture.nativeElement as HTMLElement;

    expect(fixture.componentInstance.isAuthenticated()).toBe(false);
    expect((compiled.textContent.match(/Sign In/g) || []).length).toBe(1);
    expect((compiled.textContent.match(/Get Started/g) || []).length).toBe(1);
  });

  it('hides Sign In when unauthenticated on /login', () => {
    const fixture = TestBed.createComponent(AppComponent);
    fixture.componentInstance.currentUrl = '/login';
    fixture.detectChanges();
    const compiled = fixture.nativeElement as HTMLElement;

    expect(compiled.textContent).toContain('Get Started');
    expect(compiled.textContent).not.toContain('Sign In');
  });

  it('hides Get Started when unauthenticated on /register', () => {
    const fixture = TestBed.createComponent(AppComponent);
    fixture.componentInstance.currentUrl = '/register';
    fixture.detectChanges();
    const compiled = fixture.nativeElement as HTMLElement;

    expect(compiled.textContent).toContain('Sign In');
    expect(compiled.textContent).not.toContain('Get Started');
  });

  it('shows Sign Out instead of Sign In / Get Started when authenticated', async () => {
    await TestBed.resetTestingModule();
    await TestBed.configureTestingModule({
      imports: [AppComponent],
      providers: [
        provideRouter([]),
        {
          provide: AuthService,
          useValue: { isAuthenticated: () => true, isAuthenticated$: of(true), logout: () => {} }
        }
      ]
    }).compileComponents();

    const fixture = TestBed.createComponent(AppComponent);
    fixture.componentInstance.currentUrl = '/';
    fixture.detectChanges();
    const compiled = fixture.nativeElement as HTMLElement;

    expect(fixture.componentInstance.isAuthenticated()).toBe(true);
    expect(compiled.textContent).toContain('Sign Out');
    expect(compiled.textContent).not.toContain('Sign In');
    expect(compiled.textContent).not.toContain('Get Started');
  });
});
