import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { CreatePositionRequest, PositionApiModel } from '../model/position.models';

@Injectable({ providedIn: 'root' })
export class PositionApi {
  private http = inject(HttpClient);
  private readonly apiUrl = '/api/position/';

  getPositions() {
    return this.http.get<PositionApiModel[]>(this.apiUrl);
  }

  createPosition(payload: CreatePositionRequest) {
    return this.http.post<PositionApiModel>(this.apiUrl, payload);
  }
}
