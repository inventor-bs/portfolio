import { HttpErrorResponse } from '@angular/common/http';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { NEVER, of, throwError } from 'rxjs';
import { SkillService } from '../../../core/api/skill.service';
import { AdminProjectService } from './admin-project.service';
import { ProjectFormPage } from './project-form-page';
import { sampleProject } from './test-data';

describe('ProjectFormPage', () => {
  let service: {
    get: ReturnType<typeof vi.fn>;
    create: ReturnType<typeof vi.fn>;
    update: ReturnType<typeof vi.fn>;
    isSlugAvailable: ReturnType<typeof vi.fn>;
  };
  let router: Router;

  async function render(id?: string) {
    const fixture = TestBed.createComponent(ProjectFormPage);
    if (id) {
      fixture.componentRef.setInput('id', id);
    }
    await fixture.whenStable();
    return fixture;
  }

  const field = (fixture: ComponentFixture<ProjectFormPage>, key: string) =>
    (fixture.nativeElement as HTMLElement).querySelector<HTMLElement>(`[data-field="${key}"]`)!;

  function type(fixture: ComponentFixture<ProjectFormPage>, key: string, value: string, index = 0) {
    const input = field(fixture, key).querySelectorAll<HTMLInputElement | HTMLTextAreaElement>('input, textarea')[index];
    input.value = value;
    input.dispatchEvent(new Event('input'));
  }

  /** Skips the slug debounce, then lets the form re-render with the result. */
  async function settle(fixture: ComponentFixture<ProjectFormPage>) {
    vi.advanceTimersByTime(300);
    await fixture.whenStable();
  }

  async function save(fixture: ComponentFixture<ProjectFormPage>) {
    (fixture.nativeElement as HTMLElement).querySelector<HTMLButtonElement>('button[type=submit]')!.click();
    await fixture.whenStable();
  }

  beforeEach(() => {
    // Time still moves on its own so Angular's change detection runs; advanceTimersByTime skips the slug debounce.
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'setInterval', 'clearInterval'], shouldAdvanceTime: true });
    service = {
      get: vi.fn(() => of(sampleProject())),
      create: vi.fn(() => of(sampleProject({ id: 9 }))),
      update: vi.fn(() => of(sampleProject())),
      isSlugAvailable: vi.fn(() => of(true)),
    };
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        { provide: AdminProjectService, useValue: service },
        { provide: SkillService, useValue: { list: () => of([{ name: 'Angular' }, { name: 'Java' }]) } },
      ],
    });
    router = TestBed.inject(Router);
    vi.spyOn(router, 'navigateByUrl').mockResolvedValue(true);
  });

  afterEach(() => vi.useRealTimers());

  it('creates a project with the expected request body', async () => {
    const fixture = await render();
    type(fixture, 'slug', 'new-project');
    type(fixture, 'title', 'New project');
    type(fixture, 'summary', 'Short summary');
    type(fixture, 'content', '## Hello');
    type(fixture, 'startedOn', '2026-01-01');
    await settle(fixture);
    await save(fixture);

    expect(service.isSlugAvailable).toHaveBeenCalledWith('new-project', undefined);
    expect(service.create).toHaveBeenCalledTimes(1);
    const body = service.create.mock.calls[0][0];
    expect(body).toMatchObject({
      slug: 'new-project',
      title: { en: 'New project', vi: '' },
      summary: { en: 'Short summary', vi: '' },
      content: { en: '## Hello', vi: '' },
      kind: 'PERSONAL',
      status: 'DRAFT',
      featured: false,
      startedOn: '2026-01-01',
      endedOn: null,
      repoUrl: null,
      displayOrder: 0,
      skillNames: [],
      links: [],
    });
    expect(router.navigateByUrl).toHaveBeenCalledWith('/admin/projects');
  });

  it('fills the form when editing, including both links', async () => {
    const fixture = await render('3');
    expect(service.get).toHaveBeenCalledWith(3);
    const el = field(fixture, 'links');
    const urls = Array.from(el.querySelectorAll<HTMLInputElement>('[data-field="url"] input')).map((i) => i.value);
    expect(urls).toEqual(['https://a.dev', 'https://b.dev']);
    expect(field(fixture, 'title').querySelectorAll<HTMLInputElement>('input')[1].value).toBe('Procuva VI');

    await settle(fixture);
    expect(service.isSlugAvailable).toHaveBeenCalledWith('procuva', 3);
    await save(fixture);
    expect(service.update).toHaveBeenCalledWith(3, expect.objectContaining({ slug: 'procuva', links: sampleProject().links }));
  });

  it('shows the slug conflict from the server under the slug field', async () => {
    service.update.mockReturnValue(
      throwError(() => new HttpErrorResponse({ status: 409, error: { errors: { slug: 'This slug is already used by another project' } } })),
    );
    const fixture = await render('3');
    await settle(fixture);
    await save(fixture);
    expect(field(fixture, 'slug').textContent).toContain('This slug is already used by another project');
    expect(router.navigateByUrl).not.toHaveBeenCalled();
  });

  it('puts server field errors on the matching inputs, including list items', async () => {
    service.update.mockReturnValue(
      throwError(
        () =>
          new HttpErrorResponse({
            status: 400,
            error: { errors: { 'links[1].url': 'must be an http(s) URL', 'title.en': 'must not be blank' } },
          }),
      ),
    );
    const fixture = await render('3');
    await settle(fixture);
    await save(fixture);
    const secondLink = field(fixture, 'links').querySelectorAll<HTMLElement>('[data-field="url"]')[1];
    expect(secondLink.textContent).toContain('must be an http(s) URL');
    expect(field(fixture, 'title').textContent).toContain('must not be blank');
  });

  it('checks a changed slug while excluding the project being edited', async () => {
    const fixture = await render('3');
    type(fixture, 'slug', 'procuva-2');
    await settle(fixture);
    expect(service.isSlugAvailable).toHaveBeenCalledWith('procuva-2', 3);
  });

  it('blocks a second save while the first one is still running', async () => {
    service.update.mockReturnValue(NEVER);
    const fixture = await render('3');
    await settle(fixture);

    await save(fixture);
    const button = (fixture.nativeElement as HTMLElement).querySelector<HTMLButtonElement>('button[type=submit]')!;
    expect(button.disabled).toBe(true);

    button.click();
    (fixture.nativeElement as HTMLElement).querySelector('form')!.dispatchEvent(new Event('submit'));
    await fixture.whenStable();
    expect(service.update).toHaveBeenCalledTimes(1);
  });
});
