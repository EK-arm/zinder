import { Routes } from '@angular/router';
import { Malshab } from './malshab';

export const routes: Routes = [
  { path: '', redirectTo: 'discover', pathMatch: 'full' },
  {
    path: 'discover',
    component: Malshab,
  },
  {
    path: 'likes',
    component: Malshab,
  },
  {
    path: 'profile',
    component: Malshab,
  },
];
