import { Component, DestroyRef, computed, inject, signal } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MapStore } from '../../state/map.store';
import { MapCanvas } from '../map-canvas/map-canvas';

@Component({
  selector: 'app-map-page',
  imports: [DecimalPipe, ReactiveFormsModule, MapCanvas],
  templateUrl: './map-page.html',
  styleUrl: './map-page.scss',
})
export class MapPage {
  private mapStore = inject(MapStore);
  private formBuilder = inject(FormBuilder);
  private destroyRef = inject(DestroyRef);

  readonly positions = this.mapStore.positions;
  readonly isLoading = this.mapStore.isLoading;
  readonly isSaving = this.mapStore.isSaving;
  readonly error = this.mapStore.error;
  readonly selectedCoordinates = signal<{ latitude: number; longitude: number } | null>(null);
  readonly pointsCount = computed(() => this.positions().length);

  readonly pointForm = this.formBuilder.nonNullable.group({
    name: ['', [Validators.required, Validators.maxLength(60)]],
  });

  ngOnInit() {
    this.mapStore.load();
  }

  selectCoordinates(coordinates: { latitude: number; longitude: number }) {
    this.selectedCoordinates.set(coordinates);
    this.pointForm.reset();
    this.pointForm.controls.name.markAsUntouched();
  }

  submitPoint() {
    const coordinates = this.selectedCoordinates();

    if (!coordinates || this.pointForm.invalid) {
      this.pointForm.markAllAsTouched();
      return;
    }

    this.mapStore
      .create({
        name: this.pointForm.getRawValue().name.trim(),
        latitude: coordinates.latitude,
        longitude: coordinates.longitude,
      })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => this.cancelDraft(),
      });
  }

  cancelDraft() {
    this.selectedCoordinates.set(null);
    this.pointForm.reset();
  }

  clearError() {
    this.mapStore.clearError();
  }
}
