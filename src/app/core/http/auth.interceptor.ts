import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';
import { AuthStore } from '../../features/auth/state/auth.store';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const authStore = inject(AuthStore);
  const token = authStore.getToken();
  const isLoginRequest = req.url.includes('/api/auth/login/');

  const authReq = token
    ? req.clone({
        setHeaders: {
          Authorization: `Token ${token}`,
        },
      })
    : req;

  return next(authReq).pipe(
    catchError((error: HttpErrorResponse) => {
      if (error.status === 401 && !isLoginRequest) {
        authStore.logout();
      }

      return throwError(() => error);
    }),
  );
};
