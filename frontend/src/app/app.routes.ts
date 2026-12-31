import { Routes } from '@angular/router';
import { guestGuard } from './guards/auth.guard';
import { malshabGuard } from './guards/malshab.guard';
import { recruiterGuard } from './guards/recruiter.guard';

export const routes: Routes = [
  {
    path: '',
    redirectTo: 'malshab',
    pathMatch: 'full',
  },
  {
    path: 'login',
    loadComponent: () => import('./auth/login/login').then((m) => m.Login),
    canActivate: [guestGuard],
  },
  {
    path: 'signup',
    loadComponent: () => import('./auth/signup/signup').then((m) => m.Signup),
    canActivate: [guestGuard],
  },
  {
    path: 'malshab',
    loadChildren: () => import('./malshab/malshab.routes').then((m) => m.routes),
    canActivate: [malshabGuard],
  },
  {
    path: 'recruiter',
    loadChildren: () => import('./recruiter/recruiter.routes').then((m) => m.routes),
    canActivate: [recruiterGuard],
  },
  {
    path: '**',
    redirectTo: '',
  },
];
