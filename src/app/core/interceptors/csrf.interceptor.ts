import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { AuthService } from '../services/auth.service';

export const csrfInterceptor: HttpInterceptorFn = (req, next) => {
  const auth = inject(AuthService);
  const csrf = auth.csrfToken();

  const cloned = req.clone({
    withCredentials: true,
    ...(req.method !== 'GET' && csrf ? { setHeaders: { 'X-CSRF-TOKEN': csrf } } : {})
  });
  return next(cloned);
};
