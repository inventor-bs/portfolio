import { Component, inject } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService } from '../../../core/auth/auth.service';

@Component({
  selector: 'app-admin-shell',
  imports: [RouterLink, RouterLinkActive, RouterOutlet],
  template: `
    <header class="mx-auto flex max-w-6xl items-center justify-between px-4 py-5">
      <a routerLink="/admin" class="font-extrabold tracking-tight">Duc<span class="text-gradient">.admin</span></a>
      <nav class="flex items-center gap-5 text-sm font-bold">
        <a routerLink="/admin/projects" routerLinkActive="text-violet-700 dark:text-violet-300">Projects</a>
        <a routerLink="/en" class="text-slate-600 dark:text-slate-300">View site</a>
        <button type="button" (click)="logout()" class="rounded-full border border-slate-300 px-3 py-1 dark:border-white/20">
          Sign out
        </button>
      </nav>
    </header>
    <main class="mx-auto max-w-6xl px-4 pb-16">
      <router-outlet />
    </main>
  `,
})
export class AdminShell {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  protected logout(): void {
    this.auth.logout().subscribe(() => void this.router.navigateByUrl('/admin/login'));
  }
}
