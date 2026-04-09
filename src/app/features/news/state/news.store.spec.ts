import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { NewsStore } from './news.store';

describe('NewsStore', () => {
  let store: NewsStore;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [NewsStore, provideHttpClient(), provideHttpClientTesting()],
    });

    store = TestBed.inject(NewsStore);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should load news list', () => {
    store.load();

    const request = httpMock.expectOne('/api/news/');
    expect(request.request.method).toBe('GET');

    request.flush([
      {
        id: 1,
        title: 'Новость 1',
        content: 'Контент 1',
      },
    ]);

    expect(store.items()).toEqual([
      {
        id: 1,
        title: 'Новость 1',
        content: 'Контент 1',
      },
    ]);
    expect(store.isLoading()).toBe(false);
    expect(store.error()).toBeNull();
  });

  it('should set error on failed request', () => {
    store.load();

    const request = httpMock.expectOne('/api/news/');
    request.flush('Server error', { status: 500, statusText: 'Server Error' });

    expect(store.items()).toEqual([]);
    expect(store.isLoading()).toBe(false);
    expect(store.error()).toBe('Не удалось загрузить новости. Попробуйте обновить страницу.');
  });
});
