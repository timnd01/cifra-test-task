import { ComponentFixture, TestBed } from '@angular/core/testing';
import { vi } from 'vitest';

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

import { MapCanvas } from './map-canvas';

describe('MapCanvas', () => {
  let component: MapCanvas;
  let fixture: ComponentFixture<MapCanvas>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MapCanvas],
    }).compileComponents();

    fixture = TestBed.createComponent(MapCanvas);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('positions', []);
    fixture.componentRef.setInput('draftCoordinates', null);
    fixture.detectChanges();
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
