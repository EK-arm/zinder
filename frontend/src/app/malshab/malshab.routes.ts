import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./malshab').then((m) => m.Malshab),
    children: [
      {
        path: '',
        redirectTo: 'discover',
        pathMatch: 'full',
      },
      {
        path: 'discover',
        loadComponent: () => import('./discover/discover').then((m) => m.Discover),
      },
      {
        path: 'likes',
        loadComponent: () => import('./likes/likes').then((m) => m.Likes),
      },
      {
        path: 'profile',
        loadComponent: () => import('./profile/profile').then((m) => m.Profile),
      },
    ],
  },
];
