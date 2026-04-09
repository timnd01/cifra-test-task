import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { vi } from 'vitest';
import { AuthStore } from '../../../features/auth/state/auth.store';

import { Header } from './header';

@Component({
  template: '',
})
class DummyRouteComponent {}

describe('Header', () => {
  let component: Header;
  let fixture: ComponentFixture<Header>;
  let router: Router;
  let authStoreMock: {
    isLoggedIn: ReturnType<typeof vi.fn>;
    logout: ReturnType<typeof vi.fn>;
  };

  beforeEach(async () => {
    authStoreMock = {
      isLoggedIn: vi.fn().mockReturnValue(false),
      logout: vi.fn(),
    };

    await TestBed.configureTestingModule({
      imports: [Header],
      providers: [
        provideRouter([{ path: 'next', component: DummyRouteComponent }]),
        { provide: AuthStore, useValue: authStoreMock },
      ],
    }).compileComponents();

    router = TestBed.inject(Router);
    vi.spyOn(router, 'navigate').mockResolvedValue(true);

    fixture = TestBed.createComponent(Header);
    component = fixture.componentInstance;
    fixture.detectChanges();
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should toggle menu state', () => {
    expect(component.isMenuOpen()).toBe(false);

    component.toggleMenu();
    expect(component.isMenuOpen()).toBe(true);

    component.closeMenu();
    expect(component.isMenuOpen()).toBe(false);
  });

  it('should close menu and navigate on logout', () => {
    component.toggleMenu();

    component.logout();

    expect(component.isMenuOpen()).toBe(false);
    expect(authStoreMock.logout).toHaveBeenCalled();
    expect(router.navigate).toHaveBeenCalledWith(['/login']);
  });
  it('should close menu after navigation', async () => {
    component.toggleMenu();
    expect(component.isMenuOpen()).toBe(true);

    await router.navigateByUrl('/next');

    expect(component.isMenuOpen()).toBe(false);
  });
});
