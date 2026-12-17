import { Component, computed, inject, signal } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { Observable, Subject, catchError, combineLatest, debounceTime, distinctUntilChanged, map, of, startWith, switchMap, tap } from 'rxjs';
import { ProjectFilter, ProjectSummary } from '../../../../core/api/api.models';
import { ProjectService } from '../../../../core/api/project.service';
import { BentoCard } from '../../../../shared/ui/bento-card/bento-card';
import { Chip } from '../../../../shared/ui/chip/chip';
import { ProjectCard } from '../project-card/project-card';

type ListState = { status: 'loading' } | { status: 'error' } | { status: 'ok'; items: ProjectSummary[] };

const SEARCH_DEBOUNCE_MS = 300;

@Component({
  selector: 'app-projects-page',
  imports: [BentoCard, Chip, ProjectCard, ReactiveFormsModule],
  templateUrl: './projects-page.html',
})
export class ProjectsPage {
  private readonly service = inject(ProjectService);
  private readonly retry$ = new Subject<void>();

  protected readonly search = new FormControl('', { nonNullable: true });
  protected readonly tag = signal<string | null>(null);

  // Chips come from the first unfiltered result, so they stay visible while a search or chip narrows the list.
  private readonly allTags = signal<string[]>([]);
  protected readonly tags = computed(() => this.allTags());

  private readonly query$ = this.search.valueChanges.pipe(
    debounceTime(SEARCH_DEBOUNCE_MS),
    map((q) => q.trim()),
    // After the debounce, so the first load does not wait.
    startWith(''),
    distinctUntilChanged(),
  );

  protected readonly state = toSignal(
    combineLatest([this.query$, toObservable(this.tag), this.retry$.pipe(startWith(undefined))]).pipe(
      // switchMap drops the previous request when the input changes, so a slow older answer cannot replace a newer one.
      switchMap(([q, tag]) => this.load(q, tag)),
    ),
    { initialValue: { status: 'loading' } as ListState },
  );

  protected readonly items = computed(() => {
    const state = this.state();
    return state.status === 'ok' ? state.items : [];
  });

  protected retry(): void {
    this.retry$.next();
  }

  protected select(tag: string): void {
    this.tag.update((current) => (current === tag ? null : tag));
  }

  // catchError sits inside switchMap: one failed request ends only this inner stream, and the search keeps working.
  private load(q: string, tag: string | null): Observable<ListState> {
    const filter: ProjectFilter = { ...(q && { q }), ...(tag && { tag }) };
    return this.service.list(filter).pipe(
      tap((items) => {
        if (!q && !tag && !this.allTags().length) {
          this.allTags.set([...new Set(items.flatMap((p) => p.skills.map((s) => s.name)))]);
        }
      }),
      map((items): ListState => ({ status: 'ok', items })),
      startWith({ status: 'loading' } as ListState),
      catchError(() => of({ status: 'error' } as ListState)),
    );
  }
}
