import { Injectable, inject, signal } from '@angular/core';
import { finalize } from 'rxjs';
import { NewsApi } from '../data/news.api';
import { NewsItem } from '../model/news.models';

@Injectable({ providedIn: 'root' })
export class NewsStore {
  private newsApi = inject(NewsApi);

  readonly items = signal<NewsItem[]>([]);
  readonly isLoading = signal(false);
  readonly error = signal<string | null>(null);

  load() {
    this.isLoading.set(true);
    this.error.set(null);

    this.newsApi
      .getNews()
      .pipe(finalize(() => this.isLoading.set(false)))
      .subscribe({
        next: (items) => {
          this.items.set(items);
        },
        error: (error) => {
          console.error('Ошибка при загрузке новостей', error);
          this.error.set('Не удалось загрузить новости. Попробуйте обновить страницу.');
        },
      });
  }

  clearError() {
    this.error.set(null);
  }
}
