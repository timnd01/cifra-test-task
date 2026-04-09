import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { NewsItem } from '../model/news.models';

@Injectable({ providedIn: 'root' })
export class NewsApi {
  private http = inject(HttpClient);

  getNews() {
    return this.http.get<NewsItem[]>('/api/news/');
  }
}
