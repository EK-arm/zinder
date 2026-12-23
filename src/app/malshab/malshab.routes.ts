import { Routes } from '@angular/router';
import { Malshab } from './malshab';
import { Discover } from './discover/discover';
import { Profile } from './profile/profile';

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
        component: Profile,
      },
    ],
  },
];
