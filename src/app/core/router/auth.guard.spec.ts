import { TestBed } from '@angular/core/testing';
import {
  ActivatedRouteSnapshot,
  provideRouter,
  Router,
  RouterStateSnapshot,
  UrlTree,
} from '@angular/router';
import { vi } from 'vitest';
import { AuthStore } from '../../features/auth/state/auth.store';
import { authGuard } from './auth.guard';

describe('authGuard', () => {
  let router: Router;
  let route: ActivatedRouteSnapshot;
  let state: RouterStateSnapshot;
  let authStoreMock: {
    isLoggedIn: ReturnType<typeof vi.fn>;
  };

  beforeEach(() => {
    authStoreMock = {
      isLoggedIn: vi.fn(),
    };

    TestBed.configureTestingModule({
      providers: [provideRouter([]), { provide: AuthStore, useValue: authStoreMock }],
    });

    router = TestBed.inject(Router);
    route = new ActivatedRouteSnapshot();
    state = { url: '/map' } as RouterStateSnapshot;
  });

  it('should allow authenticated users', () => {
    authStoreMock.isLoggedIn.mockReturnValue(true);

    const result = TestBed.runInInjectionContext(() => authGuard(route, state));

    expect(result).toBe(true);
  });

  it('should redirect guests to login', () => {
    authStoreMock.isLoggedIn.mockReturnValue(false);

    const result = TestBed.runInInjectionContext(() => authGuard(route, state)) as UrlTree;

    expect(router.serializeUrl(result)).toBe('/login');
  });
});
