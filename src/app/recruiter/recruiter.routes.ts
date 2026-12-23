import { Routes } from '@angular/router';
import { Recruiter } from './recruiter';
import { CreateJob } from './create-job/create-job';

export const routes: Routes = [
  { path: '', redirectTo: 'jobs', pathMatch: 'full' },
  {
    path: 'jobs',
    component: Recruiter,
  },
  {
    path: 'jobs/new',
    component: CreateJob,
  },
  {
    path: '**',
    redirectTo: '',
  },
];
