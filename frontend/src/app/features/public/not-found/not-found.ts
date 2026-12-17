import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { BentoCard } from '../../../shared/ui/bento-card/bento-card';

@Component({
  selector: 'app-not-found',
  imports: [RouterLink, BentoCard],
  template: `
    <app-bento-card class="mx-auto mt-10 max-w-xl text-center">
      <p class="font-mono text-6xl font-extrabold"><span class="text-gradient">404</span></p>
      <h1 class="mt-2 text-xl font-bold">Page not found</h1>
      <p class="mt-1 text-slate-600 dark:text-slate-300">The page you are looking for does not exist or was moved.</p>
      <a routerLink="/en" class="mt-5 inline-block rounded-full bg-violet-600 px-5 py-2 text-sm font-bold text-white">Back to home</a>
    </app-bento-card>
  `,
})
export class NotFound {}
