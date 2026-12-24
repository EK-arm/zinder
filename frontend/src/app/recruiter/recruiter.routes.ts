import { Routes } from '@angular/router';
import { Recruiter } from './recruiter';
import { CreateJob } from './create-job/create-job';
import { AssignedJobs } from './assigned-jobs/assigned-jobs';

export const routes: Routes = [
  { path: '', redirectTo: 'jobs', pathMatch: 'full' },
  {
    path: 'jobs',
    component: AssignedJobs,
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
