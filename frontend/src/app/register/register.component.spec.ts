import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';

import { RegisterComponent } from './register.component';

describe('RegisterComponent', () => {
  let component: RegisterComponent;
  let fixture: ComponentFixture<RegisterComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RegisterComponent, RouterTestingModule]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(RegisterComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('exposes a declarative WebMCP registration tool that never auto-submits', () => {
    const form = fixture.nativeElement.querySelector('form') as HTMLFormElement;
    expect(form.getAttribute('toolname')).toBe('register_streamflow');
    expect(form.getAttribute('tooldescription')).toBeTruthy();
    expect(form.hasAttribute('toolautosubmit')).toBe(false);
    expect(form.querySelector('#registerEmail')?.getAttribute('toolparamdescription')).toBeTruthy();
    expect(form.querySelector('#registerPassword')?.getAttribute('toolparamdescription')).toBeTruthy();
  });
});
