import { HttpClient, HttpErrorResponse, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { authInterceptor } from './auth.interceptor';
import { AuthService } from './auth.service';

describe('authInterceptor', () => {
  let http: HttpTestingController;
  let client: HttpClient;
  let router: Router;

  const unauthorized = { status: 401, statusText: 'Unauthorized' };

  function loginAs(token: string) {
    TestBed.inject(AuthService).login('a@b.c', 'x').subscribe();
    http.expectOne('/api/auth/login').flush({ accessToken: token, expiresIn: 900 });
  }

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(withInterceptors([authInterceptor])), provideHttpClientTesting(), provideRouter([])],
    });
    http = TestBed.inject(HttpTestingController);
    client = TestBed.inject(HttpClient);
    router = TestBed.inject(Router);
    vi.spyOn(router, 'navigate').mockResolvedValue(true);
  });

  afterEach(() => http.verify());

  it('adds the bearer header only to admin requests', () => {
    loginAs('abc');
    client.get('/api/admin/x').subscribe();
    client.get('/api/public/x').subscribe();
    expect(http.expectOne('/api/admin/x').request.headers.get('Authorization')).toBe('Bearer abc');
    expect(http.expectOne('/api/public/x').request.headers.has('Authorization')).toBe(false);
  });

  it('on 401 refreshes once and retries with the new token', () => {
    loginAs('old');
    let body: unknown;
    client.get('/api/admin/x').subscribe((b) => (body = b));
    http.expectOne('/api/admin/x').flush({}, unauthorized);
    http.expectOne('/api/auth/refresh').flush({ accessToken: 'new', expiresIn: 900 });
    const retry = http.expectOne('/api/admin/x');
    expect(retry.request.headers.get('Authorization')).toBe('Bearer new');
    retry.flush({ ok: true });
    expect(body).toEqual({ ok: true });
  });

  it('two requests failing with 401 share one refresh and are both retried', () => {
    loginAs('old');
    client.get('/api/admin/a').subscribe();
    client.get('/api/admin/b').subscribe();
    http.expectOne('/api/admin/a').flush({}, unauthorized);
    http.expectOne('/api/admin/b').flush({}, unauthorized);
    http.expectOne('/api/auth/refresh').flush({ accessToken: 'new', expiresIn: 900 });
    expect(http.expectOne('/api/admin/a').request.headers.get('Authorization')).toBe('Bearer new');
    expect(http.expectOne('/api/admin/b').request.headers.get('Authorization')).toBe('Bearer new');
  });

  it('when refresh fails it goes to the login page and the request fails', () => {
    loginAs('old');
    let error: unknown;
    client.get('/api/admin/x').subscribe({ error: (e) => (error = e) });
    http.expectOne('/api/admin/x').flush({}, unauthorized);
    http.expectOne('/api/auth/refresh').flush({}, unauthorized);
    expect(router.navigate).toHaveBeenCalledWith(['/admin/login']);
    expect(error).toBeInstanceOf(HttpErrorResponse);
    expect(TestBed.inject(AuthService).accessToken()).toBeNull();
  });

  it('a 401 from the refresh endpoint itself does not trigger another refresh', () => {
    TestBed.inject(AuthService).refresh().subscribe({ error: () => undefined });
    http.expectOne('/api/auth/refresh').flush({}, unauthorized);
    http.expectNone('/api/auth/refresh');
  });

  it('other errors pass through without a refresh', () => {
    loginAs('abc');
    let status = 0;
    client.get('/api/admin/x').subscribe({ error: (e: HttpErrorResponse) => (status = e.status) });
    http.expectOne('/api/admin/x').flush({}, { status: 409, statusText: 'Conflict' });
    http.expectNone('/api/auth/refresh');
    expect(status).toBe(409);
  });
});
