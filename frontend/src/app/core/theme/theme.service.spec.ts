import { TestBed } from '@angular/core/testing';
import { vi } from 'vitest';
import { ThemeService } from './theme.service';

function stubSystemPrefersLight(prefersLight: boolean): void {
  window.matchMedia = ((query: string) =>
    ({ matches: query.includes('light') && prefersLight, media: query }) as MediaQueryList) as typeof window.matchMedia;
}

describe('ThemeService', () => {
  beforeEach(() => {
    localStorage.clear();
    document.documentElement.classList.remove('dark');
    stubSystemPrefersLight(false);
  });

  const create = () => TestBed.inject(ThemeService);

  it('defaults to dark when nothing is stored and the system does not prefer light', () => {
    expect(create().theme()).toBe('dark');
    expect(document.documentElement.classList.contains('dark')).toBe(true);
  });

  it('follows the system when it prefers light and nothing is stored', () => {
    stubSystemPrefersLight(true);
    expect(create().theme()).toBe('light');
    expect(document.documentElement.classList.contains('dark')).toBe(false);
  });

  it('prefers the stored choice over the system setting', () => {
    stubSystemPrefersLight(true);
    localStorage.setItem('theme', 'dark');
    expect(create().theme()).toBe('dark');
  });

  it('ignores an invalid stored value', () => {
    localStorage.setItem('theme', 'purple');
    expect(create().theme()).toBe('dark');
  });

  it('toggle flips the theme, updates the html class and remembers the choice', () => {
    const service = create();
    service.toggle();
    expect(service.theme()).toBe('light');
    expect(document.documentElement.classList.contains('dark')).toBe(false);
    expect(localStorage.getItem('theme')).toBe('light');
    service.toggle();
    expect(service.theme()).toBe('dark');
    expect(document.documentElement.classList.contains('dark')).toBe(true);
    expect(localStorage.getItem('theme')).toBe('dark');
  });

  it('still works when browser storage is blocked', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new DOMException('blocked', 'SecurityError');
    });
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('blocked', 'SecurityError');
    });
    const service = create();
    expect(service.theme()).toBe('dark');
    expect(() => service.toggle()).not.toThrow();
    expect(service.theme()).toBe('light');
    vi.restoreAllMocks();
  });
});
