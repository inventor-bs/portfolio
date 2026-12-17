import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of } from 'rxjs';
import { AdminProjectService } from './admin-project.service';
import { ProjectListPage } from './project-list-page';
import { sampleProject } from './test-data';

describe('ProjectListPage', () => {
  const service = {
    list: vi.fn(() => of([sampleProject(), sampleProject({ id: 4, slug: 'draft', title: { en: 'Draft one', vi: null }, status: 'DRAFT' })])),
    remove: vi.fn(() => of(undefined)),
  };

  async function render() {
    TestBed.configureTestingModule({ providers: [provideRouter([]), { provide: AdminProjectService, useValue: service }] });
    const fixture = TestBed.createComponent(ProjectListPage);
    await fixture.whenStable();
    return fixture;
  }

  const button = (root: HTMLElement, text: string) =>
    Array.from(root.querySelectorAll<HTMLButtonElement>('button')).find((b) => b.textContent!.trim() === text)!;

  beforeEach(() => vi.clearAllMocks());

  it('shows one row per project', async () => {
    const el: HTMLElement = (await render()).nativeElement;
    const rows = el.querySelectorAll('tbody tr');
    expect(rows.length).toBe(2);
    expect(rows[0].textContent).toContain('Procuva');
    expect(rows[1].textContent).toContain('DRAFT');
    expect(el.querySelector('a[href="/admin/projects/new"]')).not.toBeNull();
    expect(rows[0].querySelector('a[href="/admin/projects/3"]')).not.toBeNull();
  });

  it('deletes only after the in-page confirmation', async () => {
    const fixture = await render();
    const el: HTMLElement = fixture.nativeElement;
    const row = el.querySelectorAll<HTMLElement>('tbody tr')[0];
    button(row, 'Delete').click();
    await fixture.whenStable();
    expect(service.remove).not.toHaveBeenCalled();
    expect(row.textContent).toContain('Delete "Procuva"?');

    button(el.querySelectorAll<HTMLElement>('tbody tr')[0], 'Confirm').click();
    await fixture.whenStable();
    expect(service.remove).toHaveBeenCalledWith(3);
    expect(el.querySelectorAll('tbody tr').length).toBe(1);
  });

  it('cancel keeps the row', async () => {
    const fixture = await render();
    const el: HTMLElement = fixture.nativeElement;
    button(el.querySelectorAll<HTMLElement>('tbody tr')[0], 'Delete').click();
    await fixture.whenStable();
    button(el.querySelectorAll<HTMLElement>('tbody tr')[0], 'Cancel').click();
    await fixture.whenStable();
    expect(service.remove).not.toHaveBeenCalled();
    expect(el.querySelectorAll('tbody tr').length).toBe(2);
  });
});
