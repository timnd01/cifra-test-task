import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { AuthRequest, AuthResponse } from '../model/auth.models';

@Injectable({ providedIn: 'root' })
export class AuthApi {
  private http = inject(HttpClient);
  private readonly apiUrl = '/api/auth/login/';

  login(credentials: AuthRequest) {
    return this.http.post<AuthResponse>(this.apiUrl, credentials);
  }
}
