import { AbstractControl, AsyncValidatorFn, ValidationErrors, ValidatorFn } from '@angular/forms';
import { Observable, catchError, map, of, switchMap, timer } from 'rxjs';

// Same patterns as the backend, so the browser and the API agree on what is valid.
const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const HTTP_URL = /^https?:\/\/\S+$/;

const isEmpty = (value: unknown) => value === null || value === undefined || value === '';

export const slugValidator: ValidatorFn = (control) =>
  isEmpty(control.value) || SLUG.test(control.value) ? null : { slug: true };

export const urlValidator: ValidatorFn = (control) =>
  isEmpty(control.value) || HTTP_URL.test(control.value) ? null : { url: true };

/** Attached to the group because it has to read two controls; the error names the end field so the form can show it there. */
export function dateRangeValidator(startKey: string, endKey: string): ValidatorFn {
  return (group: AbstractControl): ValidationErrors | null => {
    const start = group.get(startKey)?.value;
    const end = group.get(endKey)?.value;
    if (isEmpty(start) || isEmpty(end)) {
      return null;
    }
    // ISO dates (YYYY-MM-DD) compare correctly as strings.
    return end < start ? { dateRange: { field: endKey } } : null;
  };
}

/**
 * Angular unsubscribes from the previous run when the value changes, so the timer acts as a debounce.
 * A failed check returns null: the user is not blocked, and the server still rejects a duplicate on save.
 */
export function uniqueSlugValidator(check: (slug: string) => Observable<boolean>, debounceMs = 300): AsyncValidatorFn {
  return (control) => {
    if (isEmpty(control.value)) {
      return of(null);
    }
    return timer(debounceMs).pipe(
      switchMap(() => check(control.value)),
      map((available) => (available ? null : { slugTaken: true })),
      catchError(() => of(null)),
    );
  };
}
