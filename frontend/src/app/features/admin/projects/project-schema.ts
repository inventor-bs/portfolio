import { Validators } from '@angular/forms';
import { Observable } from 'rxjs';
import { FormSchema } from '../dynamic-form/field-config';
import { dateRangeValidator, slugValidator, uniqueSlugValidator, urlValidator } from '../dynamic-form/validators';

export function projectSchema(skillNames: string[], isSlugAvailable: (slug: string) => Observable<boolean>): FormSchema {
  return {
    fields: [
      {
        key: 'slug',
        label: 'Slug',
        type: 'text',
        required: true,
        validators: [slugValidator, Validators.maxLength(80)],
        asyncValidators: [uniqueSlugValidator(isSlugAvailable)],
      },
      { key: 'title', label: 'Title', type: 'text', localized: true },
      { key: 'summary', label: 'Summary', type: 'textarea', localized: true },
      { key: 'content', label: 'Content (Markdown)', type: 'markdown', localized: true },
      {
        key: 'kind',
        label: 'Kind',
        type: 'select',
        options: [
          { value: 'PERSONAL', label: 'Personal' },
          { value: 'WORK', label: 'Work' },
        ],
      },
      {
        key: 'status',
        label: 'Status',
        type: 'select',
        options: [
          { value: 'DRAFT', label: 'Draft' },
          { value: 'PUBLISHED', label: 'Published' },
        ],
      },
      { key: 'featured', label: 'Featured on the home page', type: 'checkbox' },
      { key: 'startedOn', label: 'Started on', type: 'date' },
      { key: 'endedOn', label: 'Ended on', type: 'date' },
      { key: 'displayOrder', label: 'Display order', type: 'number' },
      { key: 'coverImageUrl', label: 'Cover image URL', type: 'text', validators: [urlValidator] },
      { key: 'repoUrl', label: 'Repository URL', type: 'text', validators: [urlValidator] },
      { key: 'liveUrl', label: 'Live URL', type: 'text', validators: [urlValidator] },
      { key: 'skillNames', label: 'Skills', type: 'chips', options: skillNames.map((name) => ({ value: name, label: name })) },
      {
        key: 'links',
        label: 'Links',
        type: 'list',
        itemLabel: 'link',
        itemFields: [
          { key: 'label', label: 'Label', type: 'text', required: true },
          { key: 'url', label: 'URL', type: 'text', required: true, validators: [urlValidator] },
        ],
      },
    ],
    groupValidators: [dateRangeValidator('startedOn', 'endedOn')],
  };
}
