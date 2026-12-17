import { Routes } from '@angular/router';
import { Shell } from './features/public/shell/shell';

const notFound = () => import('./features/public/not-found/not-found').then((m) => m.NotFound);

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'en' },
  {
    path: 'en',
    component: Shell,
    children: [
      {
        path: '',
        title: 'Nguyen Hong Duc — Fullstack developer',
        loadComponent: () => import('./features/public/home/home').then((m) => m.Home),
      },
      {
        path: 'projects',
        title: 'Projects — Nguyen Hong Duc',
        loadComponent: () => import('./features/public/projects/projects-page/projects-page').then((m) => m.ProjectsPage),
      },
      {
        path: 'projects/:slug',
        title: 'Project — Nguyen Hong Duc',
        loadComponent: () => import('./features/public/projects/project-detail/project-detail').then((m) => m.ProjectDetailPage),
      },
      { path: '**', title: 'Not found', loadComponent: notFound },
    ],
  },
  { path: 'admin', loadChildren: () => import('./features/admin/admin.routes').then((m) => m.ADMIN_ROUTES) },
  { path: '**', component: Shell, children: [{ path: '', title: 'Not found', loadComponent: notFound }] },
];
