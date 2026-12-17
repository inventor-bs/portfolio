import { Routes } from '@angular/router';
import { authGuard } from '../../core/auth/auth.guard';
import { Login } from './login/login';
import { AdminShell } from './shell/admin-shell';

export const ADMIN_ROUTES: Routes = [
  { path: 'login', title: 'Sign in — Admin', component: Login },
  {
    path: '',
    component: AdminShell,
    canActivate: [authGuard],
    children: [],
  },
];
