import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ProjectSummary } from '../../../../core/api/api.models';
import { BentoCard } from '../../../../shared/ui/bento-card/bento-card';
import { Chip } from '../../../../shared/ui/chip/chip';

@Component({
  selector: 'app-project-card',
  imports: [RouterLink, BentoCard, Chip],
  template: `
    <app-bento-card class="h-full">
      @if (project().coverImageUrl) {
        <img [src]="project().coverImageUrl" alt="" class="mb-3 h-36 w-full rounded-xl object-cover" />
      }
      <p class="font-mono text-xs text-slate-500 dark:text-slate-400">{{ project().kind === 'WORK' ? 'Work' : 'Personal' }}</p>
      <a [routerLink]="['/en/projects', project().slug]" class="mt-1 block text-xl font-extrabold">
        <span class="text-gradient">{{ project().title }}</span>
      </a>
      <p class="mt-2 text-slate-600 dark:text-slate-300">{{ project().summary }}</p>
      <div class="mt-3 flex flex-wrap gap-2">
        @for (skill of project().skills; track skill.name) {
          <app-chip>{{ skill.name }}</app-chip>
        }
      </div>
    </app-bento-card>
  `,
})
export class ProjectCard {
  readonly project = input.required<ProjectSummary>();
}
