import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { Subject, throwError } from 'rxjs';
import { vi } from 'vitest';
import { AuthStore } from '../../state/auth.store';

import { LoginPage } from './login-page';

describe('LoginPage', () => {
  let component: LoginPage;
  let fixture: ComponentFixture<LoginPage>;
  let router: Router;
  let authStoreMock: {
    isLoggedIn: ReturnType<typeof vi.fn>;
    isLoading: ReturnType<typeof vi.fn>;
    error: ReturnType<typeof vi.fn>;
    login: ReturnType<typeof vi.fn>;
  };

  beforeEach(async () => {
    authStoreMock = {
      isLoggedIn: vi.fn().mockReturnValue(false),
      isLoading: vi.fn().mockReturnValue(false),
      error: vi.fn().mockReturnValue(null),
      login: vi.fn(),
    };

    await TestBed.configureTestingModule({
      imports: [LoginPage],
      providers: [provideRouter([]), { provide: AuthStore, useValue: authStoreMock }],
    }).compileComponents();

    router = TestBed.inject(Router);
    vi.spyOn(router, 'navigate').mockResolvedValue(true);

    fixture = TestBed.createComponent(LoginPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should not submit invalid form', () => {
    component.submit();

    expect(authStoreMock.login).not.toHaveBeenCalled();
    expect(component.loginForm.controls.username.touched).toBe(true);
    expect(component.loginForm.controls.password.touched).toBe(true);
  });

  it('should submit valid form and navigate on success', () => {
    const loginRequest$ = new Subject<string>();
    authStoreMock.login.mockReturnValue(loginRequest$.asObservable());

    component.loginForm.setValue({
      username: 'admin',
      password: '123',
    });

    component.submit();

    expect(authStoreMock.login).toHaveBeenCalledWith({
      username: 'admin',
      password: '123',
    });

    loginRequest$.next('token');
    loginRequest$.complete();

    expect(router.navigate).toHaveBeenCalledWith(['/news']);
  });

  it('should keep component stable on failed login', () => {
    authStoreMock.login.mockReturnValue(throwError(() => new Error('login failed')));

    component.loginForm.setValue({
      username: 'admin',
      password: 'wrong',
    });

    component.submit();

    expect(authStoreMock.login).toHaveBeenCalled();
  });
});
