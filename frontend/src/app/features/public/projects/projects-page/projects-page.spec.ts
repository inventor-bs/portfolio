import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Observable, Subject, of, throwError } from 'rxjs';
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
      return calls <= 1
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

describe('ProjectsPage search', () => {
  beforeEach(() => vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'setInterval', 'clearInterval', 'Date'], shouldAdvanceTime: true }));
  afterEach(() => vi.useRealTimers());

  function type(el: HTMLElement, value: string) {
    const input = el.querySelector<HTMLInputElement>('input[type=search]')!;
    input.value = value;
    input.dispatchEvent(new Event('input'));
  }

  it('waits 300 ms after typing before calling the API once', async () => {
    const { fixture, el, listFn } = setup();
    await fixture.whenStable();
    expect(listFn).toHaveBeenCalledTimes(1);
    type(el, 'a');
    type(el, 'an');
    type(el, 'ang');
    vi.advanceTimersByTime(299);
    expect(listFn).toHaveBeenCalledTimes(1);
    vi.advanceTimersByTime(1);
    expect(listFn).toHaveBeenCalledTimes(2);
    expect(listFn).toHaveBeenLastCalledWith({ q: 'ang' });
  });

  it('does not search again for the same text', async () => {
    const { fixture, el, listFn } = setup();
    await fixture.whenStable();
    type(el, 'a');
    vi.advanceTimersByTime(300);
    expect(listFn).toHaveBeenCalledTimes(2);
    type(el, '');
    type(el, 'a ');
    vi.advanceTimersByTime(300);
    expect(listFn).toHaveBeenCalledTimes(2);
  });

  it('shows only the latest result when an older request answers late', async () => {
    const responses = new Map<string, Subject<ProjectSummary[]>>();
    const { fixture, el } = setup((f) => {
      if (!f?.q) {
        return of([personal, work, bare]);
      }
      const subject = new Subject<ProjectSummary[]>();
      responses.set(f.q, subject);
      return subject;
    });
    await fixture.whenStable();
    type(el, 'an');
    vi.advanceTimersByTime(300);
    type(el, 'ang');
    vi.advanceTimersByTime(300);
    responses.get('ang')!.next([personal]);
    responses.get('an')!.next([work]);
    await fixture.whenStable();
    expect(el.textContent).toContain('This portfolio');
    expect(el.textContent).not.toContain('Procuva');
  });

  it('keeps searching after a failed request', async () => {
    const { fixture, el } = setup((f) =>
      f?.q === 'x' ? throwError(() => new Error('down')) : of(f?.q === 'y' ? [work] : [personal, work, bare]),
    );
    await fixture.whenStable();
    type(el, 'x');
    vi.advanceTimersByTime(300);
    await fixture.whenStable();
    expect(el.textContent).toContain('Could not load');
    type(el, 'y');
    vi.advanceTimersByTime(300);
    await fixture.whenStable();
    expect(el.textContent).toContain('Procuva');
    expect(el.textContent).not.toContain('Could not load');
  });

  it('combines the search text with the selected chip', async () => {
    const { fixture, el, listFn } = setup();
    await fixture.whenStable();
    type(el, 'port');
    vi.advanceTimersByTime(300);
    Array.from(el.querySelectorAll<HTMLButtonElement>('button[aria-pressed]')).find((b) => b.textContent?.trim() === 'Angular')!.click();
    await fixture.whenStable();
    expect(listFn).toHaveBeenLastCalledWith({ q: 'port', tag: 'Angular' });
  });

  it('says so when nothing matches', async () => {
    const { fixture, el } = setup((f) => of(f?.q ? [] : [personal]));
    await fixture.whenStable();
    type(el, 'zzz');
    vi.advanceTimersByTime(300);
    await fixture.whenStable();
    expect(el.textContent).toContain('No projects match');
  });
});
