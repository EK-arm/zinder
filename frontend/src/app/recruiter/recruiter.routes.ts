import { Routes } from '@angular/router';

export const routes: Routes = [
  { path: '', redirectTo: 'jobs', pathMatch: 'full' },
  {
    path: 'jobs',
    loadComponent: () => import('./assigned-jobs/assigned-jobs').then((m) => m.AssignedJobs),
  },
  {
    path: 'jobs/new',
    loadComponent: () => import('./create-job/create-job').then((m) => m.CreateJob),
  },
  {
    path: '**',
    redirectTo: '',
  },
];
