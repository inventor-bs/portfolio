import { Component, computed, input } from '@angular/core';

const BASE = 'inline-block rounded-full border px-2.5 py-1 font-mono text-xs';
const ACTIVE = 'border-violet-400 bg-violet-500/15';
const IDLE = 'border-slate-300 dark:border-white/15';

@Component({
  selector: 'app-chip',
  template: '<ng-content />',
  host: { '[class]': 'classes()' },
})
export class Chip {
  readonly active = input(false);
  protected readonly classes = computed(() => `${BASE} ${this.active() ? ACTIVE : IDLE}`);
}
