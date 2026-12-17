import { Component, computed, inject, signal } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { ProjectService } from '../../../../core/api/project.service';
import { BentoCard } from '../../../../shared/ui/bento-card/bento-card';
import { Chip } from '../../../../shared/ui/chip/chip';
import { ProjectCard } from '../project-card/project-card';

@Component({
  selector: 'app-projects-page',
  imports: [BentoCard, Chip, ProjectCard],
  templateUrl: './projects-page.html',
})
export class ProjectsPage {
  private readonly service = inject(ProjectService);

  protected readonly tag = signal<string | null>(null);

  // The unfiltered list only supplies the chip options, so chips stay visible while filtering.
  private readonly all = rxResource({ stream: () => this.service.list() });
  protected readonly projects = rxResource({
    params: () => this.tag(),
    stream: ({ params }) => this.service.list(params ? { tag: params } : {}),
  });

  protected readonly tags = computed(() => {
    const names = (this.all.hasValue() ? this.all.value() : []).flatMap((p) => p.skills.map((s) => s.name));
    return [...new Set(names)];
  });

  protected readonly visible = computed(() => (this.projects.hasValue() ? this.projects.value() : undefined));

  protected retry(): void {
    this.all.reload();
    this.projects.reload();
  }

  protected select(tag: string): void {
    this.tag.update((current) => (current === tag ? null : tag));
  }
}
