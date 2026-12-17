import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Observable, of } from 'rxjs';
import { vi } from 'vitest';
import { ProjectFilter, ProjectSummary, Skill } from '../../../../core/api/api.models';
import { ProjectService } from '../../../../core/api/project.service';
import { ProjectsPage } from './projects-page';

const angular: Skill = { name: 'Angular', category: 'FRONTEND', iconKey: null };
const react: Skill = { name: 'React', category: 'FRONTEND', iconKey: null };
const personal: ProjectSummary = {
  slug: 'portfolio', title: 'This portfolio', summary: 'Mine', coverImageUrl: null,
  kind: 'PERSONAL', featured: true, skills: [angular],
};
const work: ProjectSummary = {
  slug: 'procuva', title: 'Procuva', summary: 'Banking', coverImageUrl: null,
  kind: 'WORK', featured: false, skills: [react],
};
const bare: ProjectSummary = {
  slug: 'bare', title: 'Bare', summary: 'No skills', coverImageUrl: null,
  kind: 'PERSONAL', featured: false, skills: [],
};

function setup(list?: (filter?: ProjectFilter) => Observable<ProjectSummary[]>) {
  const listFn = vi.fn(list ?? ((f?: ProjectFilter) => of(f?.tag === 'Angular' ? [personal] : [personal, work, bare])));
  TestBed.configureTestingModule({
    providers: [provideRouter([]), { provide: ProjectService, useValue: { list: listFn } }],
  });
  const fixture = TestBed.createComponent(ProjectsPage);
  fixture.detectChanges();
  return { fixture, el: fixture.nativeElement as HTMLElement, listFn };
}

describe('ProjectsPage', () => {
  it('shows every project, including one without skills or cover image', async () => {
    const { fixture, el } = setup();
    await fixture.whenStable();
    expect(el.textContent).toContain('This portfolio');
    expect(el.textContent).toContain('Procuva');
    expect(el.textContent).toContain('Bare');
  });

  it('labels projects as work or personal', async () => {
    const { fixture, el } = setup();
    await fixture.whenStable();
    expect(el.textContent).toContain('Personal');
    expect(el.textContent).toContain('Work');
  });

  it('filters by the clicked skill chip through the API', async () => {
    const { fixture, el, listFn } = setup();
    await fixture.whenStable();
    const chip = Array.from(el.querySelectorAll<HTMLButtonElement>('button[aria-pressed]')).find(
      (b) => b.textContent?.trim() === 'Angular',
    );
    chip?.click();
    fixture.detectChanges();
    await fixture.whenStable();
    expect(listFn).toHaveBeenCalledWith({ tag: 'Angular' });
    expect(el.textContent).toContain('This portfolio');
    expect(el.textContent).not.toContain('Procuva');
  });

  it('shows an error with retry when the API fails', async () => {
    const { fixture, el } = setup(() => new Observable<ProjectSummary[]>((s) => s.error(new Error('down'))));
    await fixture.whenStable();
    expect(el.textContent).toContain('Could not load');
    expect(el.querySelector('button')?.textContent).toContain('Try again');
  });

  it('brings the filter chips back after a retry', async () => {
    let calls = 0;
    const { fixture, el } = setup(() => {
      calls++;
      return calls <= 2
        ? new Observable<ProjectSummary[]>((s) => s.error(new Error('down')))
        : of([personal, work]);
    });
    await fixture.whenStable();
    el.querySelector<HTMLButtonElement>('button')?.click();
    fixture.detectChanges();
    await fixture.whenStable();
    expect(el.textContent).toContain('This portfolio');
    expect(el.querySelector('button[aria-pressed]')).not.toBeNull();
  });
});
