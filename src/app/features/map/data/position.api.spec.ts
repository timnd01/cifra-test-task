import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { PositionApi } from './position.api';

describe('PositionApi', () => {
  let api: PositionApi;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [PositionApi, provideHttpClient(), provideHttpClientTesting()],
    });

    api = TestBed.inject(PositionApi);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should fetch positions', () => {
    api.getPositions().subscribe();

    const request = httpMock.expectOne('/api/position/');
    expect(request.request.method).toBe('GET');
  });

  it('should create position', () => {
    api
      .createPosition({
        name: 'Point',
        latitude: 55.75,
        longitude: 37.61,
      })
      .subscribe();

    const request = httpMock.expectOne('/api/position/');
    expect(request.request.method).toBe('POST');
    expect(request.request.body).toEqual({
      name: 'Point',
      latitude: 55.75,
      longitude: 37.61,
    });
  });
});
