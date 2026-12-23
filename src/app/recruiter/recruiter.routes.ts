import { Routes } from '@angular/router';
import { Recruiter } from './recruiter';

export const routes: Routes = [
  { path: '', redirectTo: 'jobs', pathMatch: 'full' },
  {
    path: 'jobs',
    component: Recruiter,
  },
  {
    path: 'jobs/new',
    component: Recruiter,
  },
  {
    path: '**',
    redirectTo: '',
  },
];
