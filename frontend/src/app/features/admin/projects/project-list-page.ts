import { Component, OnInit, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AdminProjectService, ProjectAdmin } from './admin-project.service';

@Component({
  selector: 'app-project-list-page',
  imports: [RouterLink],
  template: `
    <div class="flex items-center justify-between">
      <h1 class="text-2xl font-extrabold">Projects</h1>
      <a routerLink="/admin/projects/new" class="rounded-full bg-violet-600 px-4 py-2 text-sm font-bold text-white">New project</a>
    </div>
    @if (loadError()) {
      <p role="alert" class="mt-6 text-sm text-rose-700 dark:text-rose-300">Could not load projects.</p>
    } @else if (projects(); as list) {
      @if (deleteError()) {
        <p role="alert" class="mt-4 text-sm text-rose-700 dark:text-rose-300">{{ deleteError() }}</p>
      }
      <div class="mt-6 overflow-x-auto">
        <table class="w-full text-left text-sm">
          <thead class="border-b border-slate-200 text-xs uppercase tracking-wide text-slate-500 dark:border-white/10 dark:text-slate-400">
            <tr>
              <th class="py-2 pr-4">Title</th>
              <th class="py-2 pr-4">Status</th>
              <th class="py-2 pr-4">Kind</th>
              <th class="py-2 pr-4">Featured</th>
              <th class="py-2"><span class="sr-only">Actions</span></th>
            </tr>
          </thead>
          <tbody>
            @for (project of list; track project.id) {
              <tr class="border-b border-slate-100 dark:border-white/5">
                <td class="py-3 pr-4 font-bold">{{ project.title.en }}</td>
                <td class="py-3 pr-4 font-mono text-xs">{{ project.status }}</td>
                <td class="py-3 pr-4 font-mono text-xs">{{ project.kind }}</td>
                <td class="py-3 pr-4">{{ project.featured ? 'Yes' : '' }}</td>
                <td class="py-3 text-right">
                  @if (confirmingId() === project.id) {
                    <span class="mr-3">Delete "{{ project.title.en }}"?</span>
                    <button type="button" (click)="remove(project)" class="mr-2 font-bold text-rose-700 dark:text-rose-300">Confirm</button>
                    <button type="button" (click)="confirmingId.set(null)" class="font-bold">Cancel</button>
                  } @else {
                    <a [routerLink]="['/admin/projects', project.id]" class="mr-3 font-bold text-violet-700 dark:text-violet-300">Edit</a>
                    <button type="button" (click)="confirmingId.set(project.id)" class="font-bold text-rose-700 dark:text-rose-300">Delete</button>
                  }
                </td>
              </tr>
            } @empty {
              <tr><td colspan="5" class="py-6 text-slate-500">No projects yet.</td></tr>
            }
          </tbody>
        </table>
      </div>
    } @else {
      <p class="mt-6 text-sm text-slate-500">Loading…</p>
    }
  `,
})
export class ProjectListPage implements OnInit {
  private readonly service = inject(AdminProjectService);

  protected readonly projects = signal<ProjectAdmin[] | null>(null);
  protected readonly loadError = signal(false);
  protected readonly confirmingId = signal<number | null>(null);
  protected readonly deleteError = signal<string | null>(null);

  ngOnInit(): void {
    this.service.list().subscribe({
      next: (projects) => this.projects.set(projects),
      error: () => this.loadError.set(true),
    });
  }

  protected remove(project: ProjectAdmin): void {
    this.deleteError.set(null);
    this.service.remove(project.id).subscribe({
      next: () => {
        this.projects.update((list) => list?.filter((p) => p.id !== project.id) ?? null);
        this.confirmingId.set(null);
      },
      error: () => this.deleteError.set(`Could not delete "${project.title.en}".`),
    });
  }
}
