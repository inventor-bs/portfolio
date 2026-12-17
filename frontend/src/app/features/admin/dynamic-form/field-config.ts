import { AsyncValidatorFn, ValidatorFn } from '@angular/forms';

export type FieldType = 'text' | 'textarea' | 'markdown' | 'number' | 'checkbox' | 'select' | 'date' | 'chips' | 'list';

export interface FieldOption {
  value: string;
  label: string;
}

export interface FieldConfig {
  key: string;
  label: string;
  type: FieldType;
  /** Becomes a `{ en, vi }` group; English is always required, Vietnamese is optional. */
  localized?: boolean;
  required?: boolean;
  validators?: ValidatorFn[];
  asyncValidators?: AsyncValidatorFn[];
  /** For select and chips. */
  options?: FieldOption[];
  /** For list: the fields of one item, rendered as a FormArray of groups. */
  itemFields?: FieldConfig[];
  /** For list: the noun on the add button, e.g. "link" → "Add link". */
  itemLabel?: string;
}

export interface FormSchema {
  fields: FieldConfig[];
  /** Rules that need more than one field, attached to the root group. */
  groupValidators?: ValidatorFn[];
}
