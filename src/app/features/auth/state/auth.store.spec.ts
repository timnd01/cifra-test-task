import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { AuthStore } from './auth.store';

describe('AuthStore', () => {
  let store: AuthStore;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    localStorage.clear();

    TestBed.configureTestingModule({
      providers: [AuthStore, provideHttpClient(), provideHttpClientTesting()],
    });

    store = TestBed.inject(AuthStore);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
    localStorage.clear();
  });

  it('should restore token from localStorage', () => {
    localStorage.setItem('token', 'persisted-token');

    const restoredStore = TestBed.runInInjectionContext(() => new AuthStore());

    expect(restoredStore.getToken()).toBe('persisted-token');
    expect(restoredStore.isLoggedIn()).toBe(true);
  });

  it('should save token on successful login', () => {
    let responseToken: string | undefined;

    store
      .login({
        username: 'admin',
        password: '123',
      })
      .subscribe((token) => {
        responseToken = token;
      });

    const request = httpMock.expectOne('/api/auth/login/');
    request.flush({ token: 'new-token' });

    expect(responseToken).toBe('new-token');
    expect(store.getToken()).toBe('new-token');
    expect(store.isLoggedIn()).toBe(true);
    expect(store.isLoading()).toBe(false);
    expect(store.error()).toBeNull();
    expect(localStorage.getItem('token')).toBe('new-token');
  });

  it('should support key-based auth response', () => {
    let responseToken: string | undefined;

    store
      .login({
        username: 'admin',
        password: '123',
      })
      .subscribe((token) => {
        responseToken = token;
      });

    const request = httpMock.expectOne('/api/auth/login/');
    request.flush({ key: 'legacy-token' });

    expect(responseToken).toBe('legacy-token');
    expect(store.getToken()).toBe('legacy-token');
  });

  it('should expose api error on failed login', () => {
    let emittedError: unknown;

    store
      .login({
        username: 'admin',
        password: 'wrong',
      })
      .subscribe({
        error: (error) => {
          emittedError = error;
        },
      });

    const request = httpMock.expectOne('/api/auth/login/');
    request.flush(
      {
        non_field_errors: ['Invalid credentials'],
      },
      { status: 400, statusText: 'Bad Request' },
    );

    expect(emittedError).toBeTruthy();
    expect(store.getToken()).toBeNull();
    expect(store.isLoggedIn()).toBe(false);
    expect(store.isLoading()).toBe(false);
    expect(store.error()).toBe('Invalid credentials');
  });

  it('should clear token and error on logout', () => {
    localStorage.setItem('token', 'existing-token');
    const hydratedStore = TestBed.runInInjectionContext(() => new AuthStore());

    hydratedStore.logout();

    expect(hydratedStore.getToken()).toBeNull();
    expect(hydratedStore.isLoggedIn()).toBe(false);
    expect(hydratedStore.error()).toBeNull();
    expect(localStorage.getItem('token')).toBeNull();
  });
});
