import { ComponentFixture, TestBed } from '@angular/core/testing';
import { signal } from '@angular/core';
import { vi } from 'vitest';
import { AuthStore } from '../../../auth/state/auth.store';
import { NewsStore } from '../../state/news.store';

import { NewsPage } from './news-page';

describe('NewsPage', () => {
  let component: NewsPage;
  let fixture: ComponentFixture<NewsPage>;
  let newsStoreMock: {
    items: ReturnType<typeof signal>;
    isLoading: ReturnType<typeof signal>;
    error: ReturnType<typeof signal>;
    load: ReturnType<typeof vi.fn>;
    clearError: ReturnType<typeof vi.fn>;
  };
  let authStoreMock: {
    isLoggedIn: ReturnType<typeof signal>;
  };

  beforeEach(async () => {
    newsStoreMock = {
      items: signal([
        { id: 1, title: 'Новость 1', content: 'Контент 1' },
        { id: 2, title: 'Новость 2', content: 'Контент 2' },
      ]),
      isLoading: signal(false),
      error: signal(null),
      load: vi.fn(),
      clearError: vi.fn(),
    };

    authStoreMock = {
      isLoggedIn: signal(false),
    };

    await TestBed.configureTestingModule({
      imports: [NewsPage],
      providers: [
        { provide: NewsStore, useValue: newsStoreMock },
        { provide: AuthStore, useValue: authStoreMock },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(NewsPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should load news on init', () => {
    expect(newsStoreMock.load).toHaveBeenCalled();
  });

  it('should not switch to grid view when user is not logged in', () => {
    component.setView('grid');

    expect(component.viewMode()).toBe('list');
  });

  it('should switch to grid view when user is logged in', () => {
    authStoreMock.isLoggedIn.set(true);

    component.setView('grid');

    expect(component.viewMode()).toBe('grid');
  });
});
