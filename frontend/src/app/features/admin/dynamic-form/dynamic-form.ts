import { NgTemplateOutlet } from '@angular/common';
import { Component, input, output } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { AbstractControl, FormArray, FormControl, FormControlStatus, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { startWith, switchMap } from 'rxjs';
import { buildListItem } from './build-form';
import { FieldConfig, FormSchema } from './field-config';

const MESSAGES: Record<string, string> = {
  required: 'Required',
  slug: 'Use lowercase letters, digits and single dashes',
  slugTaken: 'This slug is already used by another project',
  url: 'Must start with http:// or https://',
  email: 'Enter a valid email',
  maxlength: 'Too long',
};

@Component({
  selector: 'app-dynamic-form',
  imports: [ReactiveFormsModule, NgTemplateOutlet],
  templateUrl: './dynamic-form.html',
})
export class DynamicForm {
  readonly schema = input.required<FormSchema>();
  readonly form = input.required<FormGroup>();
  readonly submitLabel = input('Save');
  /** True while the parent is saving; blocks a second submit. */
  readonly busy = input(false);
  readonly submitted = output<void>();

  protected readonly langs = ['en', 'vi'] as const;

  // Async validators finish outside any template event; reading this signal re-renders the form when they do.
  protected readonly status = toSignal(
    toObservable(this.form).pipe(switchMap((form) => form.statusChanges.pipe(startWith(form.status)))),
    { initialValue: 'VALID' as FormControlStatus },
  );

  protected control(group: AbstractControl, path: string): FormControl {
    return group.get(path) as FormControl;
  }

  protected array(group: AbstractControl, key: string): FormArray<FormGroup> {
    return group.get(key) as FormArray<FormGroup>;
  }

  protected error(control: AbstractControl | null): string | null {
    if (!control?.touched || !control.errors) {
      return null;
    }
    const [key, value] = Object.entries(control.errors)[0];
    // The page puts the API's message under 'server' when a save is rejected.
    if (key === 'server') {
      return String(value);
    }
    return MESSAGES[key] ?? 'Invalid value';
  }

  protected groupError(group: AbstractControl, key: string): string | null {
    const dateRange = group.errors?.['dateRange'] as { field: string } | undefined;
    return dateRange?.field === key && group.get(key)?.touched ? 'End date must be on or after the start date' : null;
  }

  protected addItem(group: AbstractControl, field: FieldConfig): void {
    const list = this.array(group, field.key);
    list.push(buildListItem(field.itemFields ?? []));
    list.markAsDirty();
  }

  protected removeItem(group: AbstractControl, field: FieldConfig, index: number): void {
    const list = this.array(group, field.key);
    list.removeAt(index);
    list.markAsDirty();
  }

  protected toggleChip(control: FormControl<string[]>, value: string, checked: boolean): void {
    const rest = control.value.filter((v) => v !== value);
    control.setValue(checked ? [...rest, value] : rest);
    control.markAsDirty();
    control.markAsTouched();
  }

  protected onSubmit(): void {
    const form = this.form();
    form.markAllAsTouched();
    if (this.busy() || form.invalid || form.pending) {
      return;
    }
    this.submitted.emit();
  }
}
