import { Component, ViewEncapsulation, computed, input } from '@angular/core';
import { renderMarkdown } from './render-markdown';

@Component({
  selector: 'app-markdown-viewer',
  template: '<div class="markdown" [innerHTML]="html()"></div>',
  styleUrl: './markdown-viewer.css',
  // The HTML is injected at runtime, so scoped (emulated) styles would not reach it.
  encapsulation: ViewEncapsulation.None,
})
export class MarkdownViewer {
  readonly source = input.required<string>();
  protected readonly html = computed(() => renderMarkdown(this.source()));
}
