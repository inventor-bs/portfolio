import { AbstractControl, FormArray, FormControl, FormGroup, ValidatorFn, Validators } from '@angular/forms';
import { FieldConfig, FormSchema } from './field-config';

type Values = Record<string, unknown>;

export function buildForm(schema: FormSchema, value: Values = {}): FormGroup {
  return new FormGroup(controlsFor(schema.fields, value), { validators: schema.groupValidators ?? [] });
}

export function buildListItem(fields: FieldConfig[], value: Values = {}): FormGroup {
  return new FormGroup(controlsFor(fields, value));
}

function controlsFor(fields: FieldConfig[], value: Values): Record<string, AbstractControl> {
  return Object.fromEntries(fields.map((field) => [field.key, controlFor(field, value[field.key])]));
}

function controlFor(field: FieldConfig, value: unknown): AbstractControl {
  const extra = field.validators ?? [];
  const validators: ValidatorFn[] = field.required ? [Validators.required, ...extra] : extra;

  if (field.localized) {
    const text = (value ?? {}) as { en?: string | null; vi?: string | null };
    return new FormGroup({
      en: new FormControl(text.en ?? '', { nonNullable: true, validators: [Validators.required, ...extra] }),
      vi: new FormControl(text.vi ?? '', { nonNullable: true, validators: extra }),
    });
  }

  switch (field.type) {
    case 'list':
      return new FormArray(
        ((value as Values[] | null) ?? []).map((item) => buildListItem(field.itemFields ?? [], item)),
        { validators },
      );
    case 'chips':
      return new FormControl<string[]>([...((value as string[] | null) ?? [])], { nonNullable: true, validators });
    case 'checkbox':
      return new FormControl<boolean>(Boolean(value), { nonNullable: true });
    case 'number':
      return new FormControl<number | null>((value as number | null) ?? null, { validators });
    default: {
      const control = new FormControl<string>((value as string | null) ?? '', { nonNullable: true, validators });
      // Added after construction: a check started by the constructor finished without updating the rendered form,
      // so an edit form stayed pending and Save stayed disabled (reproduced in project-form-page.spec).
      control.setAsyncValidators(field.asyncValidators ?? []);
      return control;
    }
  }
}
