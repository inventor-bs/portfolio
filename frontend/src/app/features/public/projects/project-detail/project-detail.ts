import { HttpErrorResponse } from '@angular/common/http';
import { Component, computed, inject, input } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { ProjectService } from '../../../../core/api/project.service';
import { BentoCard } from '../../../../shared/ui/bento-card/bento-card';
import { Chip } from '../../../../shared/ui/chip/chip';
import { MarkdownViewer } from '../../../../shared/ui/markdown-viewer/markdown-viewer';
import { NotFound } from '../../not-found/not-found';

@Component({
  selector: 'app-project-detail',
  imports: [RouterLink, BentoCard, Chip, MarkdownViewer, NotFound],
  templateUrl: './project-detail.html',
})
export class ProjectDetailPage {
  private readonly service = inject(ProjectService);

  // Bound from the :slug route parameter (component input binding).
  readonly slug = input.required<string>();

  protected readonly project = rxResource({
    params: () => this.slug(),
    stream: ({ params }) => this.service.get(params),
  });

  protected readonly data = computed(() => (this.project.hasValue() ? this.project.value() : undefined));
  protected readonly notFound = computed(() => {
    const error = this.project.error();
    return error instanceof HttpErrorResponse && error.status === 404;
  });
}
