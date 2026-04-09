import { Routes } from '@angular/router';
import { authGuard } from './core/router/auth.guard';

export const routes: Routes = [
  {
    path: 'news',
    title: 'Новости проекта',
    loadComponent: () => import('./features/news/ui/news-page/news-page').then((m) => m.NewsPage),
  },
  {
    path: 'login',
    title: 'Авторизация',
    loadComponent: () =>
      import('./features/auth/ui/login-page/login-page').then((m) => m.LoginPage),
  },
  {
    path: 'map',
    title: 'Карта объектов',
    canActivate: [authGuard],
    loadComponent: () => import('./features/map/ui/map-page/map-page').then((m) => m.MapPage),
  },
  {
    path: '',
    redirectTo: 'news',
    pathMatch: 'full',
  },
  {
    path: '**',
    redirectTo: 'news',
  },
];
