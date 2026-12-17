import { Routes } from '@angular/router';
import { Shell } from './features/public/shell/shell';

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
    ],
  },
];
