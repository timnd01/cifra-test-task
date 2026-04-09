import { HttpErrorResponse } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { catchError, finalize, map, tap, throwError } from 'rxjs';
import { AuthApi } from '../data/auth.api';
import { AuthRequest, AuthResponse } from '../model/auth.models';

type AuthErrorResponse = {
  non_field_errors?: string[];
};

@Injectable({ providedIn: 'root' })
export class AuthStore {
  private authApi = inject(AuthApi);
  private readonly storageKey = 'token';

  #token = signal<string | null>(localStorage.getItem(this.storageKey));

  readonly isLoggedIn = computed(() => !!this.#token());
  readonly isLoading = signal(false);
  readonly error = signal<string | null>(null);

  login(credentials: AuthRequest) {
    this.isLoading.set(true);
    this.error.set(null);

    return this.authApi.login(credentials).pipe(
      map((response) => this.extractToken(response)),
      tap((token) => {
        localStorage.setItem(this.storageKey, token);
        this.#token.set(token);
      }),
      catchError((error: unknown) => {
        this.error.set(this.extractErrorMessage(error));
        return throwError(() => error);
      }),
      finalize(() => this.isLoading.set(false)),
    );
  }

  logout() {
    localStorage.removeItem(this.storageKey);
    this.#token.set(null);
    this.error.set(null);
  }

  clearError() {
    this.error.set(null);
  }

  getToken() {
    return this.#token();
  }

  private extractToken(response: AuthResponse) {
    const token = response.token ?? response.key;

    if (!token) {
      throw new Error('Token was not returned by the API');
    }

    return token;
  }

  private extractErrorMessage(error: unknown) {
    if (error instanceof HttpErrorResponse) {
      const apiError = error.error as AuthErrorResponse | null;
      const serverMessage = apiError?.non_field_errors?.[0];

      if (serverMessage) {
        return serverMessage;
      }
    }

    return 'Не удалось выполнить вход.';
  }
}
