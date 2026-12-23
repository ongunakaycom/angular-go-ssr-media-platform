import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';

import { LoginComponent } from './login.component';

describe('LoginComponent', () => {
  let component: LoginComponent;
  let fixture: ComponentFixture<LoginComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LoginComponent, RouterTestingModule]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(LoginComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('exposes a declarative WebMCP sign-in tool that never auto-submits', () => {
    const form = fixture.nativeElement.querySelector('form') as HTMLFormElement;
    expect(form.getAttribute('toolname')).toBe('sign_in_streamflow');
    expect(form.getAttribute('tooldescription')).toBeTruthy();
    expect(form.hasAttribute('toolautosubmit')).toBe(false);
    expect(form.querySelector('#loginEmail')?.getAttribute('toolparamdescription')).toBeTruthy();
    expect(form.querySelector('#loginPassword')?.getAttribute('toolparamdescription')).toBeTruthy();
  });
});
