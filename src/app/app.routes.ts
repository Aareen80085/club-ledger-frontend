import { Routes } from '@angular/router';
import { roleGuard } from './core/guards/role.guard';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./features/landing/landing.component').then(m => m.LandingComponent)
  },
  {
    path: 'login',
    loadComponent: () => import('./features/login/login.component').then(m => m.LoginComponent)
  },
  {
    path: 'student',
    canActivate: [roleGuard('STUDENT')],
    loadComponent: () => import('./features/student/student-dashboard.component').then(m => m.StudentDashboardComponent)
  },
  {
    path: 'dean',
    canActivate: [roleGuard('DEAN')],
    loadComponent: () => import('./features/dean/dean-console.component').then(m => m.DeanConsoleComponent)
  },
  {
    path: 'finance',
    canActivate: [roleGuard('FINANCE')],
    loadComponent: () => import('./features/finance/finance-desk.component').then(m => m.FinanceDeskComponent)
  },
  {
    path: '**',
    redirectTo: ''
  }
];
