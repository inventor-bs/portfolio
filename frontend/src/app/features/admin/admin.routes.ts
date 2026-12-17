import { Routes } from '@angular/router';
import { authGuard } from '../../core/auth/auth.guard';
import { Login } from './login/login';
import { ProjectFormPage } from './projects/project-form-page';
import { ProjectListPage } from './projects/project-list-page';
import { AdminShell } from './shell/admin-shell';

export const ADMIN_ROUTES: Routes = [
  { path: 'login', title: 'Sign in — Admin', component: Login },
  {
    path: '',
    component: AdminShell,
    canActivate: [authGuard],
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'projects' },
      { path: 'projects', title: 'Projects — Admin', component: ProjectListPage },
      { path: 'projects/new', title: 'New project — Admin', component: ProjectFormPage },
      { path: 'projects/:id', title: 'Edit project — Admin', component: ProjectFormPage },
    ],
  },
];
