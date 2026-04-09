import { Injectable, inject, signal } from '@angular/core';
import { catchError, EMPTY, finalize, map, tap, throwError } from 'rxjs';
import { PositionApi } from '../data/position.api';
import { CreatePositionRequest, Position, PositionApiModel } from '../model/position.models';

@Injectable({ providedIn: 'root' })
export class MapStore {
  private positionApi = inject(PositionApi);

  readonly positions = signal<Position[]>([]);
  readonly isLoading = signal(false);
  readonly isSaving = signal(false);
  readonly error = signal<string | null>(null);

  load() {
    this.isLoading.set(true);
    this.error.set(null);

    this.positionApi
      .getPositions()
      .pipe(
        map((positions) => positions.map((position) => this.normalizePosition(position))),
        finalize(() => this.isLoading.set(false)),
        catchError((error) => {
          this.error.set('Не удалось загрузить точки на карте.');
          return EMPTY;
        }),
      )
      .subscribe({
        next: (positions) => this.positions.set(positions),
      });
  }

  create(payload: CreatePositionRequest) {
    this.isSaving.set(true);
    this.error.set(null);

    return this.positionApi.createPosition(payload).pipe(
      map((position) => this.normalizePosition(position)),
      tap((createdPosition) => {
        this.positions.update((positions) => [...positions, createdPosition]);
      }),
      finalize(() => this.isSaving.set(false)),
      catchError((error) => {
        this.error.set('Не удалось сохранить точку. Попробуйте еще раз.');
        return throwError(() => error);
      }),
    );
  }

  clearError() {
    this.error.set(null);
  }

  private normalizePosition(position: PositionApiModel): Position {
    return {
      ...position,
      latitude: Number(position.latitude),
      longitude: Number(position.longitude),
    };
  }
}
