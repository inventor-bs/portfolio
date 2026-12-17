import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { AdminProjectService, ProjectAdminRequest } from './admin-project.service';

describe('AdminProjectService', () => {
  let http: HttpTestingController;
  let service: AdminProjectService;
  const body = { slug: 'x' } as ProjectAdminRequest;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    http = TestBed.inject(HttpTestingController);
    service = TestBed.inject(AdminProjectService);
  });

  afterEach(() => http.verify());

  it('lists, reads, creates, updates and deletes', () => {
    service.list().subscribe();
    expect(http.expectOne('/api/admin/projects').request.method).toBe('GET');
    service.get(3).subscribe();
    expect(http.expectOne('/api/admin/projects/3').request.method).toBe('GET');
    service.create(body).subscribe();
    const create = http.expectOne('/api/admin/projects');
    expect(create.request.method).toBe('POST');
    expect(create.request.body).toBe(body);
    service.update(3, body).subscribe();
    expect(http.expectOne('/api/admin/projects/3').request.method).toBe('PUT');
    service.remove(3).subscribe();
    expect(http.expectOne('/api/admin/projects/3').request.method).toBe('DELETE');
  });

  it('checks slug availability, excluding the project being edited', () => {
    let available: boolean | undefined;
    service.isSlugAvailable('my-slug', 3).subscribe((a) => (available = a));
    const req = http.expectOne((r) => r.url === '/api/admin/projects/slug-available');
    expect(req.request.params.get('slug')).toBe('my-slug');
    expect(req.request.params.get('excludeId')).toBe('3');
    req.flush({ available: false });
    expect(available).toBe(false);

    service.isSlugAvailable('new').subscribe();
    const second = http.expectOne((r) => r.url === '/api/admin/projects/slug-available');
    expect(second.request.params.has('excludeId')).toBe(false);
    second.flush({ available: true });
  });
});
