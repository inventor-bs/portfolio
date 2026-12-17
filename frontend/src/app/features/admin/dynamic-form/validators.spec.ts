import { FormControl, FormGroup, ValidationErrors } from '@angular/forms';
import { Observable, of, throwError } from 'rxjs';
import { dateRangeValidator, slugValidator, uniqueSlugValidator, urlValidator } from './validators';

describe('slugValidator', () => {
  it.each(['my-project', 'a', 'web3-app'])('accepts %s', (slug) => {
    expect(slugValidator(new FormControl(slug))).toBeNull();
  });

  it.each(['My Project', '-a', 'a-', 'a--b', 'café'])('rejects %s', (slug) => {
    expect(slugValidator(new FormControl(slug))).toEqual({ slug: true });
  });

  it('leaves empty values to required', () => {
    expect(slugValidator(new FormControl(''))).toBeNull();
  });
});

describe('urlValidator', () => {
  it.each(['https://github.com/x', 'http://localhost:4200/a'])('accepts %s', (url) => {
    expect(urlValidator(new FormControl(url))).toBeNull();
  });

  it.each(['github.com/x', 'javascript:alert(1)', 'ftp://x.dev', 'https://a b'])('rejects %s', (url) => {
    expect(urlValidator(new FormControl(url))).toEqual({ url: true });
  });

  it('leaves empty values to required', () => {
    expect(urlValidator(new FormControl(''))).toBeNull();
  });
});

describe('dateRangeValidator', () => {
  const validate = (startedOn: string, endedOn: string) =>
    dateRangeValidator('startedOn', 'endedOn')(new FormGroup({ startedOn: new FormControl(startedOn), endedOn: new FormControl(endedOn) }));

  it('ignores a missing date', () => {
    expect(validate('2026-05-01', '')).toBeNull();
    expect(validate('', '2026-05-01')).toBeNull();
  });

  it('rejects an end before the start and names the end field', () => {
    expect(validate('2026-05-01', '2026-04-30')).toEqual({ dateRange: { field: 'endedOn' } });
  });

  it('accepts the same day', () => {
    expect(validate('2026-05-01', '2026-05-01')).toBeNull();
  });
});

describe('uniqueSlugValidator', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  function run(check: (slug: string) => Observable<boolean>, value = 'my-slug') {
    let result: ValidationErrors | null | undefined;
    (uniqueSlugValidator(check)(new FormControl(value)) as Observable<ValidationErrors | null>).subscribe((r) => (result = r));
    return () => result;
  }

  it('waits 300 ms before calling the API', () => {
    const check = vi.fn(() => of(true));
    const result = run(check);
    vi.advanceTimersByTime(299);
    expect(check).not.toHaveBeenCalled();
    vi.advanceTimersByTime(1);
    expect(check).toHaveBeenCalledWith('my-slug');
    expect(result()).toBeNull();
  });

  it('reports slugTaken when the API says the slug is used', () => {
    const result = run(() => of(false));
    vi.advanceTimersByTime(300);
    expect(result()).toEqual({ slugTaken: true });
  });

  it('does not block the user when the check fails; the server still checks on save', () => {
    const result = run(() => throwError(() => new Error('offline')));
    vi.advanceTimersByTime(300);
    expect(result()).toBeNull();
  });

  it('skips the API for an empty slug', () => {
    const check = vi.fn(() => of(true));
    const result = run(check, '');
    vi.advanceTimersByTime(300);
    expect(check).not.toHaveBeenCalled();
    expect(result()).toBeNull();
  });
});
