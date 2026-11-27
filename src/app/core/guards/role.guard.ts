import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

export function roleGuard(requiredRole: 'STUDENT' | 'DEAN' | 'FINANCE'): CanActivateFn {
  return async () => {
    const auth = inject(AuthService);
    const router = inject(Router);
    let session = auth.session();
    if (!session.csrf) {
      session = await auth.refreshSession();
    }
    if (!session.username) {
      return router.createUrlTree(['/login'], { queryParams: { role: requiredRole.toLowerCase() } });
    }
    if (session.role !== requiredRole) {
      return router.createUrlTree(['/' + session.role.toLowerCase()]);
    }
    return true;
  };
}
