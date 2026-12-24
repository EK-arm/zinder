import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../auth/auth.service';

export const guestGuard: CanActivateFn = () => {
  const authService = inject(AuthService);
  const router = inject(Router);

  const loggedUser = authService.currentUser();
  if (!loggedUser) {
    return true;
  }

  const path = loggedUser.role === 'Malshab' ? '/malshab' : '/recruiter';
  return router.createUrlTree([path]);
};
