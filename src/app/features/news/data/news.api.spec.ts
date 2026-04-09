import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { NewsApi } from './news.api';

describe('NewsApi', () => {
  let api: NewsApi;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [NewsApi, provideHttpClient(), provideHttpClientTesting()],
    });

    api = TestBed.inject(NewsApi);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should fetch news items', () => {
    api.getNews().subscribe();

    const request = httpMock.expectOne('/api/news/');
    expect(request.request.method).toBe('GET');
  });
});
