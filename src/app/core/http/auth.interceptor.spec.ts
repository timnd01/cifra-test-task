import { TestBed } from '@angular/core/testing';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { vi } from 'vitest';
import { AuthStore } from '../../features/auth/state/auth.store';
import { authInterceptor } from './auth.interceptor';

describe('authInterceptor', () => {
  let http: HttpClient;
  let httpMock: HttpTestingController;
  let authStoreMock: {
    getToken: ReturnType<typeof vi.fn>;
    logout: ReturnType<typeof vi.fn>;
  };

  beforeEach(() => {
    authStoreMock = {
      getToken: vi.fn(),
      logout: vi.fn(),
    };

    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([authInterceptor])),
        provideHttpClientTesting(),
        { provide: AuthStore, useValue: authStoreMock },
      ],
    });

    http = TestBed.inject(HttpClient);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should attach auth token to requests', () => {
    authStoreMock.getToken.mockReturnValue('secure-token');

    http.get('/api/news/').subscribe();

    const request = httpMock.expectOne('/api/news/');
    expect(request.request.headers.get('Authorization')).toBe('Token secure-token');
  });

  it('should not attach auth header when token is missing', () => {
    authStoreMock.getToken.mockReturnValue(null);

    http.get('/api/news/').subscribe();

    const request = httpMock.expectOne('/api/news/');
    expect(request.request.headers.has('Authorization')).toBe(false);
  });

  it('should logout on unauthorized non-login request', () => {
    authStoreMock.getToken.mockReturnValue('secure-token');

    http.get('/api/position/').subscribe({
      error: () => {
        // The spec asserts side effects only.
      },
    });

    const request = httpMock.expectOne('/api/position/');
    request.flush('Unauthorized', { status: 401, statusText: 'Unauthorized' });

    expect(authStoreMock.logout).toHaveBeenCalled();
  });

  it('should not logout when login request fails with 401', () => {
    authStoreMock.getToken.mockReturnValue('stale-token');

    http.post('/api/auth/login/', { username: 'admin', password: 'wrong' }).subscribe({
      error: () => {
        // The spec asserts side effects only.
      },
    });

    const request = httpMock.expectOne('/api/auth/login/');
    request.flush('Unauthorized', { status: 401, statusText: 'Unauthorized' });

    expect(authStoreMock.logout).not.toHaveBeenCalled();
  });
});
