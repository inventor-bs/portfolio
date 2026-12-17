import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, input, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../../core/auth/auth.service';

const DEFAULT_TARGET = '/admin/projects';

@Component({
  selector: 'app-login',
  imports: [ReactiveFormsModule],
  template: `
    <main class="mx-auto mt-16 max-w-sm px-4">
      <h1 class="text-2xl font-extrabold">Admin sign in</h1>
      <form [formGroup]="form" (ngSubmit)="submit()" class="mt-6 space-y-4" novalidate>
        <label class="block text-sm font-bold">
          Email
          <input type="email" formControlName="email" autocomplete="username" class="field mt-1" />
          @if (form.controls.email.touched && form.controls.email.invalid) {
            <span class="mt-1 block text-xs text-rose-700 dark:text-rose-300">Enter a valid email</span>
          }
        </label>
        <label class="block text-sm font-bold">
          Password
          <input type="password" formControlName="password" autocomplete="current-password" class="field mt-1" />
          @if (form.controls.password.touched && form.controls.password.invalid) {
            <span class="mt-1 block text-xs text-rose-700 dark:text-rose-300">Enter your password</span>
          }
        </label>
        @if (error()) {
          <p role="alert" class="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-800 dark:bg-rose-950 dark:text-rose-200">
            {{ error() }}
          </p>
        }
        <button type="submit" [disabled]="pending()" class="w-full rounded-full bg-violet-600 px-5 py-2 text-sm font-bold text-white disabled:opacity-60">
          {{ pending() ? 'Signing in…' : 'Sign in' }}
        </button>
      </form>
    </main>
  `,
})
export class Login {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  readonly returnUrl = input<string>();
  protected readonly pending = signal(false);
  protected readonly error = signal<string | null>(null);
  protected readonly form = inject(FormBuilder).nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', Validators.required],
  });

  protected submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const { email, password } = this.form.getRawValue();
    this.pending.set(true);
    this.error.set(null);
    this.auth.login(email, password).subscribe({
      next: () => void this.router.navigateByUrl(this.safeTarget()),
      error: (e: unknown) => {
        this.pending.set(false);
        this.error.set(
          e instanceof HttpErrorResponse && e.status === 401 ? 'Email or password is incorrect' : 'Could not sign in. Try again.',
        );
      },
    });
  }

  // Only follow return urls inside the admin area, so a crafted link cannot send the admin elsewhere after login.
  private safeTarget(): string {
    const url = this.returnUrl();
    return url && url.startsWith('/admin/') && !url.startsWith('/admin/login') ? url : DEFAULT_TARGET;
  }
}
