import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Observable, Subject, of } from 'rxjs';
import { vi } from 'vitest';
import { Profile, ProjectSummary, Skill } from '../../../core/api/api.models';
import { ProfileService } from '../../../core/api/profile.service';
import { ProjectService } from '../../../core/api/project.service';
import { SkillService } from '../../../core/api/skill.service';
import { Home } from './home';

const profile: Profile = {
  fullName: 'Nguyen Hong Duc',
  headline: 'Fullstack developer who cares about frontend craft.',
  bio: 'bio',
  location: 'Hà Nội',
  openToWork: true,
  nowLearning: 'Angular and Spring Boot',
  email: 'me@example.com',
  githubUrl: 'https://github.com/example',
  linkedinUrl: 'https://linkedin.com/in/example',
  avatarUrl: null,
  cvUrl: null,
  yearsOfExperience: 2.5,
};
const skills: Skill[] = [
  { name: 'Angular', category: 'FRONTEND', iconKey: 'angular' },
  { name: 'Java', category: 'BACKEND', iconKey: 'java' },
];
const featured: ProjectSummary = {
  slug: 'portfolio',
  title: 'This portfolio',
  summary: 'Angular + Spring Boot',
  coverImageUrl: null,
  kind: 'PERSONAL',
  featured: true,
  skills: [skills[0]],
};

function setup(opts: { profile$?: Observable<Profile>; projects?: ProjectSummary[] } = {}) {
  const profileGet = vi.fn(() => opts.profile$ ?? of(profile));
  TestBed.configureTestingModule({
    providers: [
      provideRouter([]),
      { provide: ProfileService, useValue: { get: profileGet } },
      { provide: SkillService, useValue: { list: () => of(skills) } },
      { provide: ProjectService, useValue: { list: () => of(opts.projects ?? [featured]) } },
    ],
  });
  const fixture = TestBed.createComponent(Home);
  fixture.detectChanges();
  return { fixture, el: fixture.nativeElement as HTMLElement, profileGet };
}

describe('Home', () => {
  it('shows the name and headline from the profile', async () => {
    const { fixture, el } = setup();
    await fixture.whenStable();
    expect(el.textContent).toContain('Nguyen Hong Duc');
    expect(el.textContent).toContain('Fullstack developer who cares about frontend craft.');
  });

  it('shows the skills as the stack', async () => {
    const { fixture, el } = setup();
    await fixture.whenStable();
    expect(el.textContent).toContain('Java');
  });

  it('links the featured project to its detail page even without a cover image', async () => {
    const { fixture, el } = setup();
    await fixture.whenStable();
    const link = el.querySelector<HTMLAnchorElement>('a[href="/en/projects/portfolio"]');
    expect(link?.textContent).toContain('This portfolio');
    expect(el.querySelector('img')).toBeNull();
  });

  it('omits the featured card when no project is featured', async () => {
    const { fixture, el } = setup({ projects: [] });
    await fixture.whenStable();
    expect(el.textContent).not.toContain('Featured project');
    expect(el.textContent).toContain('Nguyen Hong Duc');
  });

  it('shows a loading skeleton while the data is on its way', () => {
    const { el } = setup({ profile$: new Subject<Profile>() });
    expect(el.querySelector('[aria-busy="true"]')).not.toBeNull();
  });

  it('shows an error with a retry button, and retry loads the page', async () => {
    const calls = vi.fn();
    const failingThenOk = new Observable<Profile>((sub) => {
      calls();
      if (calls.mock.calls.length === 1) {
        sub.error(new Error('backend down'));
      } else {
        sub.next(profile);
        sub.complete();
      }
    });
    const { fixture, el } = setup({ profile$: failingThenOk });
    await fixture.whenStable();
    expect(el.textContent).toContain('Could not load');
    el.querySelector<HTMLButtonElement>('button')?.click();
    fixture.detectChanges();
    await fixture.whenStable();
    expect(el.textContent).toContain('Nguyen Hong Duc');
  });
});
