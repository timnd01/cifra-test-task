import { Component, computed, effect, inject, signal } from '@angular/core';
import { NgClass } from '@angular/common';
import { AuthStore } from '../../../auth/state/auth.store';
import { NewsStore } from '../../state/news.store';

@Component({
  selector: 'app-news-page',
  imports: [NgClass],
  templateUrl: './news-page.html',
  styleUrl: './news-page.scss',
})
export class NewsPage {
  readonly newsStore = inject(NewsStore);
  readonly authStore = inject(AuthStore);
  readonly viewMode = signal<'list' | 'grid'>('list');
  readonly isLoggedIn = this.authStore.isLoggedIn;
  readonly newsCount = computed(() => this.newsStore.items().length);
  readonly featuredNews = computed(() => this.newsStore.items()[0] ?? null);

  constructor() {
    effect(() => {
      if (!this.isLoggedIn() && this.viewMode() === 'grid') {
        this.viewMode.set('list');
      }
    });
  }

  ngOnInit() {
    this.newsStore.load();
  }

  setView(mode: 'list' | 'grid') {
    if (mode === 'grid' && !this.isLoggedIn()) {
      return;
    }

    this.viewMode.set(mode);
  }

  reloadNews() {
    this.newsStore.load();
  }

  clearError() {
    this.newsStore.clearError();
  }
}
