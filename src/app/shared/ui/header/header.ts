import { Component, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterLink, RouterLinkActive } from '@angular/router';
import { filter } from 'rxjs';
import { AuthStore } from '../../../features/auth/state/auth.store';

@Component({
  selector: 'app-header',
  imports: [RouterLink, RouterLinkActive],
  templateUrl: './header.html',
  styleUrl: './header.scss',
})
export class Header {
  private authStore = inject(AuthStore);
  private router = inject(Router);

  readonly isLoggedIn = this.authStore.isLoggedIn;
  readonly isMenuOpen = signal(false);
  readonly authLabel = computed(() =>
    this.isLoggedIn() ? 'Доступ к карте открыт' : 'Войдите для работы с картой',
  );

  constructor() {
    this.router.events
      .pipe(
        filter((event) => event instanceof NavigationEnd),
        takeUntilDestroyed(),
      )
      .subscribe(() => this.closeMenu());
  }

  toggleMenu() {
    this.isMenuOpen.update((value) => !value);
  }

  closeMenu() {
    this.isMenuOpen.set(false);
  }

  logout() {
    this.closeMenu();
    this.authStore.logout();
    void this.router.navigate(['/login']);
  }
}
