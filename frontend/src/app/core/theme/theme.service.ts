import { DOCUMENT } from '@angular/common';
import { Injectable, inject, signal } from '@angular/core';

export type Theme = 'dark' | 'light';

const STORAGE_KEY = 'theme';

@Injectable({ providedIn: 'root' })
export class ThemeService {
  private readonly doc = inject(DOCUMENT);
  private readonly _theme = signal<Theme>(this.initialTheme());

  readonly theme = this._theme.asReadonly();

  constructor() {
    this.apply(this._theme());
  }

  toggle(): void {
    const next: Theme = this._theme() === 'dark' ? 'light' : 'dark';
    this._theme.set(next);
    this.apply(next);
    this.store(next);
  }

  private initialTheme(): Theme {
    const view = this.doc.defaultView;
    const stored = this.read();
    if (stored === 'dark' || stored === 'light') {
      return stored;
    }
    return view?.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
  }

  // Storage can throw (blocked cookies, private mode); the theme must still work without it.
  private read(): string | null {
    try {
      return this.doc.defaultView?.localStorage.getItem(STORAGE_KEY) ?? null;
    } catch {
      return null;
    }
  }

  private store(theme: Theme): void {
    try {
      this.doc.defaultView?.localStorage.setItem(STORAGE_KEY, theme);
    } catch {
      // Ignore: the choice just will not persist.
    }
  }

  private apply(theme: Theme): void {
    this.doc.documentElement.classList.toggle('dark', theme === 'dark');
  }
}
