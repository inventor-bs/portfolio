import { HttpErrorResponse } from '@angular/common/http';
import { Component, OnInit, inject, input, signal } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { Observable, forkJoin, of } from 'rxjs';
import { SkillService } from '../../../core/api/skill.service';
import { buildForm } from '../dynamic-form/build-form';
import { DynamicForm } from '../dynamic-form/dynamic-form';
import { FormSchema } from '../dynamic-form/field-config';
import { AdminProjectService, ProjectAdmin, ProjectAdminRequest } from './admin-project.service';
import { projectSchema } from './project-schema';

const NEW_PROJECT = { kind: 'PERSONAL', status: 'DRAFT', featured: false, displayOrder: 0 };
const LIST_URL = '/admin/projects';

@Component({
  selector: 'app-project-form-page',
  imports: [DynamicForm, RouterLink],
  template: `
    <h1 class="text-2xl font-extrabold">{{ id() ? 'Edit project' : 'New project' }}</h1>
    @if (loadError()) {
      <p role="alert" class="mt-6 text-sm text-rose-700 dark:text-rose-300">Could not load the project.</p>
    } @else if (view(); as v) {
      @if (saveError()) {
        <p role="alert" class="mt-4 rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-800 dark:bg-rose-950 dark:text-rose-200">
          {{ saveError() }}
        </p>
      }
      <div class="mt-6 max-w-3xl">
        <app-dynamic-form [schema]="v.schema" [form]="v.form" [submitLabel]="saving() ? 'Saving…' : 'Save'" [busy]="saving()" (submitted)="save(v.form)">
          <a [routerLink]="listUrl" class="text-sm font-bold text-slate-600 dark:text-slate-300">Cancel</a>
        </app-dynamic-form>
      </div>
    } @else {
      <p class="mt-6 text-sm text-slate-500">Loading…</p>
    }
  `,
})
export class ProjectFormPage implements OnInit {
  private readonly service = inject(AdminProjectService);
  private readonly skills = inject(SkillService);
  private readonly router = inject(Router);

  /** Route parameter; absent on /admin/projects/new. */
  readonly id = input<string>();

  protected readonly listUrl = LIST_URL;
  protected readonly view = signal<{ schema: FormSchema; form: FormGroup } | null>(null);
  protected readonly loadError = signal(false);
  protected readonly saveError = signal<string | null>(null);
  protected readonly saving = signal(false);

  ngOnInit(): void {
    const id = this.projectId();
    const project$: Observable<ProjectAdmin | null> = id === undefined ? of(null) : this.service.get(id);
    forkJoin({ skills: this.skills.list(), project: project$ }).subscribe({
      next: ({ skills, project }) => {
        const schema = projectSchema(
          skills.map((s) => s.name),
          (slug) => this.service.isSlugAvailable(slug, id),
        );
        this.view.set({ schema, form: buildForm(schema, (project ?? NEW_PROJECT) as Record<string, unknown>) });
      },
      error: () => this.loadError.set(true),
    });
  }

  protected save(form: FormGroup): void {
    const id = this.projectId();
    const body = toRequest(form.getRawValue());
    this.saving.set(true);
    this.saveError.set(null);
    const request$ = id === undefined ? this.service.create(body) : this.service.update(id, body);
    request$.subscribe({
      next: () => void this.router.navigateByUrl(LIST_URL),
      error: (error: unknown) => {
        this.saving.set(false);
        if (!(error instanceof HttpErrorResponse) || !applyServerErrors(form, error)) {
          this.saveError.set('Could not save the project. Try again.');
        }
      },
    });
  }

  private projectId(): number | undefined {
    const id = this.id();
    return id ? Number(id) : undefined;
  }
}

const emptyToNull = (value: string | null) => (value === null || value.trim() === '' ? null : value);

function toRequest(value: Record<string, any>): ProjectAdminRequest {
  return {
    slug: value['slug'],
    title: value['title'],
    summary: value['summary'],
    content: value['content'],
    coverImageUrl: emptyToNull(value['coverImageUrl']),
    repoUrl: emptyToNull(value['repoUrl']),
    liveUrl: emptyToNull(value['liveUrl']),
    kind: value['kind'],
    featured: value['featured'],
    status: value['status'],
    startedOn: emptyToNull(value['startedOn']),
    endedOn: emptyToNull(value['endedOn']),
    displayOrder: value['displayOrder'] ?? 0,
    skillNames: value['skillNames'],
    links: value['links'],
  };
}

/** Maps the API's field paths (e.g. `links[1].url`) onto the form; returns false when no error could be placed. */
function applyServerErrors(form: FormGroup, error: HttpErrorResponse): boolean {
  const errors = (error.error?.errors ?? {}) as Record<string, string>;
  let placed = false;
  for (const [path, message] of Object.entries(errors)) {
    const control = form.get(path.replace(/\[(\d+)\]/g, '.$1'));
    if (!control) {
      continue;
    }
    control.setErrors(error.status === 409 && path === 'slug' ? { slugTaken: true } : { server: message });
    control.markAsTouched();
    placed = true;
  }
  return placed;
}
