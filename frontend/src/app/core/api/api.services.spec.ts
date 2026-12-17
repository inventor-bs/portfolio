import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { ProfileService } from './profile.service';
import { ProjectService } from './project.service';
import { SkillService } from './skill.service';

describe('API services', () => {
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('ProfileService.get requests the English profile', () => {
    TestBed.inject(ProfileService).get().subscribe();
    const req = http.expectOne((r) => r.url === '/api/public/profile');
    expect(req.request.params.get('lang')).toBe('en');
    req.flush({});
  });

  it('SkillService.list requests the skills', () => {
    TestBed.inject(SkillService).list().subscribe();
    http.expectOne('/api/public/skills').flush([]);
  });

  it('ProjectService.list without a filter only sends the language', () => {
    TestBed.inject(ProjectService).list().subscribe();
    const req = http.expectOne((r) => r.url === '/api/public/projects');
    expect(req.request.params.keys().sort()).toEqual(['lang']);
    req.flush([]);
  });

  it('ProjectService.list sends tag, featured and kind filters', () => {
    TestBed.inject(ProjectService).list({ tag: 'angular', featured: true, kind: 'PERSONAL' }).subscribe();
    const req = http.expectOne((r) => r.url === '/api/public/projects');
    expect(req.request.params.get('tag')).toBe('angular');
    expect(req.request.params.get('featured')).toBe('true');
    expect(req.request.params.get('kind')).toBe('PERSONAL');
    expect(req.request.params.get('lang')).toBe('en');
    req.flush([]);
  });

  it('ProjectService.list sends the search text only when it is not empty', () => {
    const service = TestBed.inject(ProjectService);
    service.list({ q: 'ang' }).subscribe();
    expect(http.expectOne((r) => r.url === '/api/public/projects').request.params.get('q')).toBe('ang');
    service.list({ q: '' }).subscribe();
    expect(http.expectOne((r) => r.url === '/api/public/projects').request.params.has('q')).toBe(false);
  });

  it('ProjectService.get encodes the slug in the path', () => {
    TestBed.inject(ProjectService).get('my project').subscribe();
    const req = http.expectOne((r) => r.url === '/api/public/projects/my%20project');
    expect(req.request.params.get('lang')).toBe('en');
    req.flush({});
  });
});
