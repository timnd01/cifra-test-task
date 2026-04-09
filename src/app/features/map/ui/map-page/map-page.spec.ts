import { ComponentFixture, TestBed } from '@angular/core/testing';
import { signal } from '@angular/core';
import { vi } from 'vitest';
import { MapStore } from '../../state/map.store';

const mapMock = {
  on: vi.fn(),
  fitBounds: vi.fn(),
  invalidateSize: vi.fn(),
  remove: vi.fn(),
  setView: vi.fn(),
};

const layerGroupMock = {
  addTo: vi.fn(() => layerGroupMock),
  clearLayers: vi.fn(),
};

const markerMock = {
  bindTooltip: vi.fn(() => markerMock),
  addTo: vi.fn(() => markerMock),
  remove: vi.fn(),
};

vi.mock('leaflet', () => ({
  icon: vi.fn((options) => options),
  layerGroup: vi.fn(() => layerGroupMock),
  latLngBounds: vi.fn((value) => value),
  map: vi.fn(() => mapMock),
  marker: vi.fn(() => markerMock),
  tileLayer: vi.fn(() => ({
    addTo: vi.fn(),
  })),
}));

import { MapPage } from './map-page';

describe('MapPage', () => {
  let component: MapPage;
  let fixture: ComponentFixture<MapPage>;
  let mapStoreMock: {
    positions: ReturnType<typeof signal>;
    isLoading: ReturnType<typeof signal>;
    isSaving: ReturnType<typeof signal>;
    error: ReturnType<typeof signal>;
    load: ReturnType<typeof vi.fn>;
    create: ReturnType<typeof vi.fn>;
    clearError: ReturnType<typeof vi.fn>;
  };

  beforeEach(async () => {
    mapStoreMock = {
      positions: signal([]),
      isLoading: signal(false),
      isSaving: signal(false),
      error: signal(null),
      load: vi.fn(),
      create: vi.fn(),
      clearError: vi.fn(),
    };

    await TestBed.configureTestingModule({
      imports: [MapPage],
      providers: [{ provide: MapStore, useValue: mapStoreMock }],
    }).compileComponents();

    fixture = TestBed.createComponent(MapPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should load positions on init', () => {
    expect(mapStoreMock.load).toHaveBeenCalled();
  });
});
