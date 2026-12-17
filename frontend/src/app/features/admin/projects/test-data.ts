import { ProjectAdmin } from './admin-project.service';

export const sampleProject = (overrides: Partial<ProjectAdmin> = {}): ProjectAdmin => ({
  id: 3,
  slug: 'procuva',
  title: { en: 'Procuva', vi: 'Procuva VI' },
  summary: { en: 'Banking procurement', vi: null },
  content: { en: '## Body', vi: null },
  coverImageUrl: null,
  repoUrl: 'https://github.com/x/y',
  liveUrl: null,
  kind: 'WORK',
  featured: false,
  status: 'PUBLISHED',
  startedOn: '2025-01-01',
  endedOn: null,
  displayOrder: 3,
  skillNames: ['Angular'],
  links: [
    { label: 'Docs', url: 'https://a.dev' },
    { label: 'Demo', url: 'https://b.dev' },
  ],
  ...overrides,
});
