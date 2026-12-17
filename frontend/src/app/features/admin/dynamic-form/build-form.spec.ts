import { FormArray, FormControl, FormGroup, ValidatorFn } from '@angular/forms';
import { of } from 'rxjs';
import { buildForm, buildListItem } from './build-form';
import { FormSchema } from './field-config';

describe('buildForm', () => {
  const linkFields = [
    { key: 'label', label: 'Label', type: 'text' as const, required: true },
    { key: 'url', label: 'URL', type: 'text' as const, required: true },
  ];

  it('creates an en/vi group for a localized field with en required', () => {
    const form = buildForm({ fields: [{ key: 'title', label: 'Title', type: 'text', localized: true }] }, {
      title: { en: 'Hello', vi: null },
    });
    const title = form.get('title') as FormGroup;
    expect(title).toBeInstanceOf(FormGroup);
    expect(title.value).toEqual({ en: 'Hello', vi: '' });
    title.get('en')!.setValue('');
    expect(title.get('en')!.hasError('required')).toBe(true);
    expect(title.get('vi')!.valid).toBe(true);
  });

  it('creates a FormArray with one group per list item', () => {
    const form = buildForm({ fields: [{ key: 'links', label: 'Links', type: 'list', itemFields: linkFields }] }, {
      links: [
        { label: 'Docs', url: 'https://a.dev' },
        { label: 'Demo', url: 'https://b.dev' },
      ],
    });
    const links = form.get('links') as FormArray;
    expect(links).toBeInstanceOf(FormArray);
    expect(links.length).toBe(2);
    expect(links.value).toEqual([
      { label: 'Docs', url: 'https://a.dev' },
      { label: 'Demo', url: 'https://b.dev' },
    ]);
  });

  it('builds an empty list item with the item fields', () => {
    const item = buildListItem(linkFields);
    expect(item.value).toEqual({ label: '', url: '' });
    expect(item.valid).toBe(false);
  });

  it('keeps chips as an array control', () => {
    const form = buildForm({ fields: [{ key: 'skills', label: 'Skills', type: 'chips', options: [] }] }, {
      skills: ['Angular'],
    });
    expect(form.get('skills')).toBeInstanceOf(FormControl);
    expect(form.get('skills')!.value).toEqual(['Angular']);
  });

  it('fills defaults for empty values', () => {
    const schema: FormSchema = {
      fields: [
        { key: 'name', label: 'Name', type: 'text' },
        { key: 'order', label: 'Order', type: 'number' },
        { key: 'featured', label: 'Featured', type: 'checkbox' },
        { key: 'skills', label: 'Skills', type: 'chips' },
        { key: 'links', label: 'Links', type: 'list', itemFields: linkFields },
      ],
    };
    expect(buildForm(schema).value).toEqual({ name: '', order: null, featured: false, skills: [], links: [] });
  });

  it('attaches group validators to the root group', () => {
    const groupRule: ValidatorFn = (group) => (group.get('name')!.value === 'bad' ? { groupRule: true } : null);
    const form = buildForm({ fields: [{ key: 'name', label: 'Name', type: 'text' }], groupValidators: [groupRule] }, {
      name: 'bad',
    });
    expect(form.hasError('groupRule')).toBe(true);
  });

  it('runs async validators only once the value changes, so a loaded form is not stuck pending', () => {
    const check = vi.fn(() => of(null));
    const form = buildForm({ fields: [{ key: 'slug', label: 'Slug', type: 'text', asyncValidators: [check] }] }, { slug: 'procuva' });
    expect(check).not.toHaveBeenCalled();
    expect(form.status).toBe('VALID');
    form.get('slug')!.setValue('other');
    expect(check).toHaveBeenCalledTimes(1);
  });
});
