import { Component, inject } from '@angular/core';
import { RouterLink, RouterOutlet } from '@angular/router';
import { ThemeService } from '../../../core/theme/theme.service';

@Component({
  selector: 'app-shell',
  imports: [RouterLink, RouterOutlet],
  template: `
    <header class="mx-auto flex max-w-6xl items-center justify-between px-4 py-5">
      <a routerLink="/en" class="font-extrabold tracking-tight">Duc<span class="text-gradient">.dev</span></a>
      <nav class="flex items-center gap-5 text-sm font-bold">
        <a routerLink="/en/projects">Projects</a>
        <button
          type="button"
          (click)="theme.toggle()"
          [attr.aria-label]="'Switch to ' + (theme.theme() === 'dark' ? 'light' : 'dark') + ' theme'"
          class="rounded-full border border-slate-300 px-3 py-1 dark:border-white/20"
        >
          ◐
        </button>
      </nav>
    </header>
    <main class="mx-auto max-w-6xl px-4 pb-16">
      <router-outlet />
    </main>
  `,
})
export class Shell {
  protected readonly theme = inject(ThemeService);
}
