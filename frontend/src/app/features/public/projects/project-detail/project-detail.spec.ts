import { HttpErrorResponse } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Observable, of } from 'rxjs';
import { ProjectDetail } from '../../../../core/api/api.models';
import { ProjectService } from '../../../../core/api/project.service';
import { ProjectDetailPage } from './project-detail';

const detail: ProjectDetail = {
  slug: 'portfolio', title: 'This portfolio', summary: 'Mine', coverImageUrl: null,
  kind: 'PERSONAL', featured: true, skills: [{ name: 'Angular', category: 'FRONTEND', iconKey: null }],
  content: '## What it is\nThe site.', repoUrl: null, liveUrl: null, startedOn: '2026-12-17', endedOn: null,
  links: [],
};

async function setup(get: (slug: string) => Observable<ProjectDetail>) {
  TestBed.configureTestingModule({
    providers: [provideRouter([]), { provide: ProjectService, useValue: { get } }],
  });
  const fixture = TestBed.createComponent(ProjectDetailPage);
  fixture.componentRef.setInput('slug', 'portfolio');
  fixture.detectChanges();
  await fixture.whenStable();
  return fixture.nativeElement as HTMLElement;
}

describe('ProjectDetailPage', () => {
  it('renders the title and the markdown content', async () => {
    const el = await setup(() => of(detail));
    expect(el.querySelector('h1')?.textContent).toContain('This portfolio');
    expect(el.querySelector('h2')?.textContent).toBe('What it is');
  });

  it('shows no repo or live links when the project has none', async () => {
    const el = await setup(() => of(detail));
    expect(el.textContent).not.toContain('Source code');
    expect(el.textContent).not.toContain('Live site');
  });

  it('shows repo and live links when present', async () => {
    const el = await setup(() => of({ ...detail, repoUrl: 'https://github.com/x/y', liveUrl: 'https://x.dev' }));
    expect(el.querySelector<HTMLAnchorElement>('a[href="https://github.com/x/y"]')?.textContent).toContain('Source code');
    expect(el.querySelector('a[href="https://x.dev"]')?.textContent).toContain('Live site');
  });

  it('shows the not-found page when the API answers 404', async () => {
    const el = await setup(
      () => new Observable<ProjectDetail>((s) => s.error(new HttpErrorResponse({ status: 404 }))),
    );
    expect(el.textContent).toContain('Page not found');
  });

  it('shows a retryable error for other failures', async () => {
    const el = await setup(
      () => new Observable<ProjectDetail>((s) => s.error(new HttpErrorResponse({ status: 500 }))),
    );
    expect(el.textContent).toContain('Could not load');
    expect(el.textContent).not.toContain('Page not found');
  });

  it('shows extra links, opened safely in a new tab', async () => {
    const el = await setup(() =>
      of({ ...detail, links: [{ label: 'Design doc', url: 'https://docs.example/design' }, { label: 'Demo video', url: 'https://v.example' }] }),
    );
    const anchors = Array.from(el.querySelectorAll<HTMLAnchorElement>('a[target=_blank]'));
    const doc = anchors.find((a) => a.textContent?.includes('Design doc'))!;
    expect(doc.getAttribute('href')).toBe('https://docs.example/design');
    expect(doc.getAttribute('rel')).toContain('noopener');
    expect(anchors.some((a) => a.textContent?.includes('Demo video'))).toBe(true);
  });
});
