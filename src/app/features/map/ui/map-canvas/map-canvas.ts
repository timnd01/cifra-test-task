import {
  AfterViewInit,
  Component,
  ElementRef,
  OnDestroy,
  effect,
  input,
  output,
  viewChild,
} from '@angular/core';
import {
  icon,
  layerGroup,
  latLngBounds,
  map,
  marker,
  tileLayer,
  type LayerGroup,
  type LeafletMouseEvent,
  type Map,
  type Marker,
} from 'leaflet';
import { Position } from '../../model/position.models';

const defaultMarkerIcon = icon({
  iconRetinaUrl: new URL('leaflet/dist/images/marker-icon-2x.png', import.meta.url).toString(),
  iconUrl: new URL('leaflet/dist/images/marker-icon.png', import.meta.url).toString(),
  shadowUrl: new URL('leaflet/dist/images/marker-shadow.png', import.meta.url).toString(),
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  tooltipAnchor: [16, -28],
  shadowSize: [41, 41],
});

@Component({
  selector: 'app-map-canvas',
  templateUrl: './map-canvas.html',
  styleUrl: './map-canvas.scss',
})
export class MapCanvas implements AfterViewInit, OnDestroy {
  readonly positions = input<Position[]>([]);
  readonly draftCoordinates = input<{ latitude: number; longitude: number } | null>(null);
  readonly pointSelected = output<{ latitude: number; longitude: number }>();

  private mapContainer = viewChild.required<ElementRef<HTMLDivElement>>('mapContainer');
  private mapInstance: Map | null = null;
  private markersLayer: LayerGroup | null = null;
  private draftMarker: Marker | null = null;
  private hasAdjustedViewport = false;

  constructor() {
    effect(() => {
      this.renderMarkers(this.positions());
      this.renderDraftMarker(this.draftCoordinates());
    });
  }

  ngAfterViewInit() {
    this.initMap();
    this.renderMarkers(this.positions());
    this.renderDraftMarker(this.draftCoordinates());
  }

  ngOnDestroy() {
    this.mapInstance?.remove();
    this.mapInstance = null;
  }

  private initMap() {
    const container = this.mapContainer().nativeElement;

    this.mapInstance = map(container, {
      center: [56.0153, 92.8932],
      zoom: 11,
      zoomControl: true,
    });

    tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 19,
    }).addTo(this.mapInstance);

    this.markersLayer = layerGroup().addTo(this.mapInstance);
    this.mapInstance.on('click', (event: LeafletMouseEvent) => {
      this.pointSelected.emit({
        latitude: Number(event.latlng.lat.toFixed(6)),
        longitude: Number(event.latlng.lng.toFixed(6)),
      });
    });

    queueMicrotask(() => this.mapInstance?.invalidateSize());
  }

  private renderMarkers(positions: Position[]) {
    if (!this.markersLayer || !this.mapInstance) {
      return;
    }

    this.markersLayer.clearLayers();

    for (const position of positions) {
      marker([position.latitude, position.longitude], { icon: defaultMarkerIcon })
        .bindTooltip(position.name, {
          direction: 'top',
          offset: [0, -24],
        })
        .addTo(this.markersLayer);
    }

    if (!positions.length || this.hasAdjustedViewport) {
      return;
    }

    if (positions.length === 1) {
      this.mapInstance.setView([positions[0].latitude, positions[0].longitude], 13);
    } else {
      this.mapInstance.fitBounds(
        latLngBounds(positions.map((position) => [position.latitude, position.longitude] as const)),
        {
          padding: [36, 36],
        },
      );
    }

    this.hasAdjustedViewport = true;
  }

  private renderDraftMarker(draftCoordinates: { latitude: number; longitude: number } | null) {
    if (!this.mapInstance) {
      return;
    }

    this.draftMarker?.remove();
    this.draftMarker = null;

    if (!draftCoordinates) {
      return;
    }

    this.draftMarker = marker([draftCoordinates.latitude, draftCoordinates.longitude], {
      icon: defaultMarkerIcon,
      opacity: 0.75,
    })
      .bindTooltip('Новая точка', {
        direction: 'top',
        offset: [0, -24],
      })
      .addTo(this.mapInstance);
  }
}
