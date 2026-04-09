import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { MapStore } from './map.store';

describe('MapStore', () => {
  let store: MapStore;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [MapStore, provideHttpClient(), provideHttpClientTesting()],
    });

    store = TestBed.inject(MapStore);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should load and normalize positions', () => {
    store.load();

    const request = httpMock.expectOne('/api/position/');
    expect(request.request.method).toBe('GET');

    request.flush([
      {
        id: 1,
        name: 'Точка 1',
        latitude: '56.0106',
        longitude: '92.8526',
      },
    ]);

    expect(store.positions()).toEqual([
      {
        id: 1,
        name: 'Точка 1',
        latitude: 56.0106,
        longitude: 92.8526,
      },
    ]);
    expect(store.isLoading()).toBe(false);
    expect(store.error()).toBeNull();
  });

  it('should append created position', () => {
    store
      .create({
        name: 'Точка 2',
        latitude: 55.7558,
        longitude: 37.6173,
      })
      .subscribe();

    const request = httpMock.expectOne('/api/position/');
    expect(request.request.method).toBe('POST');

    request.flush({
      id: 2,
      name: 'Точка 2',
      latitude: '55.7558',
      longitude: '37.6173',
    });

    expect(store.positions()).toEqual([
      {
        id: 2,
        name: 'Точка 2',
        latitude: 55.7558,
        longitude: 37.6173,
      },
    ]);
    expect(store.isSaving()).toBe(false);
  });
  it('should set error when loading positions fails', () => {
    store.load();

    const request = httpMock.expectOne('/api/position/');
    request.flush('Server error', { status: 500, statusText: 'Server Error' });

    expect(store.positions()).toEqual([]);
    expect(store.isLoading()).toBe(false);
    expect(store.error()).toBe('Не удалось загрузить точки на карте.');
  });

  it('should set error when saving position fails', () => {
    store
      .create({
        name: 'РўРѕС‡РєР° 3',
        latitude: 60,
        longitude: 30,
      })
      .subscribe({
        error: () => {
          // The spec asserts store state only.
        },
      });

    const request = httpMock.expectOne('/api/position/');
    request.flush('Server error', { status: 500, statusText: 'Server Error' });

    expect(store.positions()).toEqual([]);
    expect(store.isSaving()).toBe(false);
    expect(store.error()).toBe('Не удалось сохранить точку. Попробуйте еще раз.');
  });
});
