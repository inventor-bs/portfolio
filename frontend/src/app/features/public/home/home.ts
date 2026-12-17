import { Component, computed, inject } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import { ProfileService } from '../../../core/api/profile.service';
import { ProjectService } from '../../../core/api/project.service';
import { SkillService } from '../../../core/api/skill.service';
import { BentoCard } from '../../../shared/ui/bento-card/bento-card';
import { Chip } from '../../../shared/ui/chip/chip';

@Component({
  selector: 'app-home',
  imports: [RouterLink, BentoCard, Chip],
  templateUrl: './home.html',
})
export class Home {
  private readonly profiles = inject(ProfileService);
  private readonly skills = inject(SkillService);
  private readonly projects = inject(ProjectService);

  protected readonly page = rxResource({
    stream: () =>
      forkJoin({
        profile: this.profiles.get(),
        skills: this.skills.list(),
        featured: this.projects.list({ featured: true }),
      }),
  });

  protected readonly data = computed(() => (this.page.hasValue() ? this.page.value() : undefined));
  protected readonly featured = computed(() => this.data()?.featured[0]);
}
