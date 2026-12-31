import {
  HttpErrorResponse,
  HttpEvent,
  HttpHandlerFn,
  HttpInterceptorFn,
  HttpRequest,
} from '@angular/common/http';
import { catchError, Observable, throwError } from 'rxjs';
import { AuthService } from './auth.service';
import { inject } from '@angular/core';
import { Router } from '@angular/router';

const safePaths = ['auth/login', 'auth/signup'];
const BASE_URL = 'http://localhost:3000/';

export const authInterceptor: HttpInterceptorFn = (
  req: HttpRequest<unknown>,
  next: HttpHandlerFn,
): Observable<HttpEvent<unknown>> => {
  const authService = inject(AuthService);
  const router = inject(Router);
  const token = authService.accessToken();
  const path = req.url.startsWith(BASE_URL) ? req.url.slice(BASE_URL.length) : '';

  let newReq = req;
  if (token && !safePaths.includes(path)) {
    newReq = req.clone({
      setHeaders: { Authorization: `Bearer ${token}` },
    });
  }

  return next(newReq).pipe(
    catchError((error) => {
      if (error instanceof HttpErrorResponse) {
        if (error.status === 401 && path !== 'auth/login') {
          authService.logout();
          router.navigate(['/login']);
        }
      }
      return throwError(() => error);
    }),
  );
};
