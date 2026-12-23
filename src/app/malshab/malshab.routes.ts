import { Routes } from '@angular/router';
import { Malshab } from './malshab';
import { Discover } from './discover/discover';

export const routes: Routes = [
  {
    path: '',
    component: Malshab,
    children: [
      {
        path: '',
        redirectTo: 'discover',
        pathMatch: 'full',
      },
      {
        path: 'discover',
        component: Discover,
      },
      {
        path: 'profile',
        component: Discover, // Swap to Profile component in the final step
      },
    ],
  },
];
