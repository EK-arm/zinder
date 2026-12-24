import { Routes } from '@angular/router';
import { Login } from './auth/login/login';
import { Signup } from './auth/signup/signup';
import { guestGuard } from './guards/auth.guard';
import { routes as malshabRoutes } from './malshab/malshab.routes';
import { routes as recruiterRoutes } from './recruiter/recruiter.routes';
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
    component: Login,
    canActivate: [guestGuard],
  },
  {
    path: 'signup',
    component: Signup,
    canActivate: [guestGuard],
  },
  {
    path: 'malshab',
    children: malshabRoutes,
    canActivate: [malshabGuard],
  },
  {
    path: 'recruiter',
    children: recruiterRoutes,
    canActivate: [recruiterGuard],
  },
  {
    path: '**',
    redirectTo: '',
  },
];
