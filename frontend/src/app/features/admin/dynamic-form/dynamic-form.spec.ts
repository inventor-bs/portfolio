import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormArray, FormGroup } from '@angular/forms';
import { buildForm } from './build-form';
import { DynamicForm } from './dynamic-form';
import { FormSchema } from './field-config';
import { dateRangeValidator, slugValidator } from './validators';

const schema: FormSchema = {
  fields: [
    { key: 'slug', label: 'Slug', type: 'text', required: true, validators: [slugValidator] },
    { key: 'title', label: 'Title', type: 'text', localized: true },
    { key: 'content', label: 'Content', type: 'markdown', localized: true },
    { key: 'notes', label: 'Notes', type: 'textarea' },
    { key: 'order', label: 'Order', type: 'number' },
    { key: 'featured', label: 'Featured', type: 'checkbox' },
    { key: 'kind', label: 'Kind', type: 'select', options: [{ value: 'WORK', label: 'Work' }, { value: 'PERSONAL', label: 'Personal' }] },
    { key: 'startedOn', label: 'Started', type: 'date' },
    { key: 'endedOn', label: 'Ended', type: 'date' },
    { key: 'skills', label: 'Skills', type: 'chips', options: [{ value: 'Angular', label: 'Angular' }, { value: 'Java', label: 'Java' }] },
    {
      key: 'links',
      label: 'Links',
      type: 'list',
      itemLabel: 'link',
      itemFields: [
        { key: 'label', label: 'Label', type: 'text', required: true },
        { key: 'url', label: 'URL', type: 'text', required: true },
      ],
    },
  ],
  groupValidators: [dateRangeValidator('startedOn', 'endedOn')],
};

describe('DynamicForm', () => {
  let fixture: ComponentFixture<DynamicForm>;
  let form: FormGroup;
  let el: HTMLElement;

  const field = (key: string) => el.querySelector<HTMLElement>(`[data-field="${key}"]`)!;
  const buttonByText = (text: string) =>
    Array.from(el.querySelectorAll<HTMLButtonElement>('button')).find((b) => b.textContent!.trim() === text)!;

  beforeEach(async () => {
    form = buildForm(schema, { kind: 'WORK', skills: ['Java'] });
    fixture = TestBed.createComponent(DynamicForm);
    fixture.componentRef.setInput('schema', schema);
    fixture.componentRef.setInput('form', form);
    await fixture.whenStable();
    el = fixture.nativeElement;
  });

  it('renders the right control for each field type', () => {
    expect(field('slug').querySelector('input[type=text]')).not.toBeNull();
    expect(field('title').querySelectorAll('input[type=text]').length).toBe(2);
    expect(field('title').textContent).toContain('EN');
    expect(field('title').textContent).toContain('VI');
    expect(field('content').querySelectorAll('textarea').length).toBe(2);
    expect(field('notes').querySelector('textarea')).not.toBeNull();
    expect(field('order').querySelector('input[type=number]')).not.toBeNull();
    expect(field('featured').querySelector('input[type=checkbox]')).not.toBeNull();
    expect(field('kind').querySelectorAll('select option').length).toBe(2);
    expect(field('startedOn').querySelector('input[type=date]')).not.toBeNull();
    expect(field('skills').querySelectorAll('input[type=checkbox]').length).toBe(2);
  });

  it('typing updates the form value', async () => {
    const input = field('title').querySelector<HTMLInputElement>('input')!;
    input.value = 'Hello';
    input.dispatchEvent(new Event('input'));
    expect(form.get('title.en')!.value).toBe('Hello');
  });

  it('toggling a chip updates the array', async () => {
    const angular = field('skills').querySelectorAll<HTMLInputElement>('input[type=checkbox]')[0];
    angular.click();
    await fixture.whenStable();
    expect(form.get('skills')!.value).toEqual(['Java', 'Angular']);
    expect(angular.checked).toBe(true);
  });

  it('adds and removes list items', async () => {
    buttonByText('Add link').click();
    await fixture.whenStable();
    const links = form.get('links') as FormArray;
    expect(links.length).toBe(1);
    expect(field('links').querySelectorAll('[data-field="url"] input').length).toBe(1);

    buttonByText('Remove').click();
    await fixture.whenStable();
    expect(links.length).toBe(0);
  });

  it('shows the date range error under the end date', async () => {
    form.patchValue({ startedOn: '2026-05-01', endedOn: '2026-04-01' });
    form.get('endedOn')!.markAsTouched();
    fixture.changeDetectorRef.markForCheck();
    await fixture.whenStable();
    expect(field('endedOn').textContent).toContain('End date must be on or after the start date');
    expect(field('startedOn').textContent).not.toContain('End date');
  });

  it('submitting an invalid form marks fields touched and does not emit', async () => {
    const submitted = vi.fn();
    fixture.componentInstance.submitted.subscribe(submitted);
    buttonByText('Save').click();
    await fixture.whenStable();
    expect(submitted).not.toHaveBeenCalled();
    expect(form.get('slug')!.touched).toBe(true);
    expect(field('slug').textContent).toContain('Required');
  });

  it('submitting a valid form emits', async () => {
    form.patchValue({ slug: 'my-project', title: { en: 'Hello' }, content: { en: 'Body' } });
    const submitted = vi.fn();
    fixture.componentInstance.submitted.subscribe(submitted);
    buttonByText('Save').click();
    await fixture.whenStable();
    expect(submitted).toHaveBeenCalledTimes(1);
  });
});
