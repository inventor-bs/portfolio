import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { AuthService } from './auth.service';

describe('AuthService', () => {
  let http: HttpTestingController;
  let auth: AuthService;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    http = TestBed.inject(HttpTestingController);
    auth = TestBed.inject(AuthService);
  });

  afterEach(() => http.verify());

  it('login keeps the access token from the response', () => {
    auth.login('admin@example.com', 'secret').subscribe();
    const req = http.expectOne('/api/auth/login');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({ email: 'admin@example.com', password: 'secret' });
    req.flush({ accessToken: 'abc', expiresIn: 900 });
    expect(auth.accessToken()).toBe('abc');
    expect(auth.isLoggedIn()).toBe(true);
  });

  it('logout calls the API and forgets the token', () => {
    auth.login('a@b.c', 'x').subscribe();
    http.expectOne('/api/auth/login').flush({ accessToken: 'abc', expiresIn: 900 });

    auth.logout().subscribe();
    http.expectOne('/api/auth/logout').flush(null, { status: 204, statusText: 'No Content' });
    expect(auth.accessToken()).toBeNull();
    expect(auth.isLoggedIn()).toBe(false);
  });

  it('two refresh calls at the same time share one request', () => {
    const seen: string[] = [];
    auth.refresh().subscribe((t) => seen.push(t));
    auth.refresh().subscribe((t) => seen.push(t));
    http.expectOne('/api/auth/refresh').flush({ accessToken: 'new', expiresIn: 900 });
    expect(seen).toEqual(['new', 'new']);
    expect(auth.accessToken()).toBe('new');
  });

  it('a later refresh sends a new request', () => {
    auth.refresh().subscribe();
    http.expectOne('/api/auth/refresh').flush({ accessToken: 'one', expiresIn: 900 });
    auth.refresh().subscribe();
    http.expectOne('/api/auth/refresh').flush({ accessToken: 'two', expiresIn: 900 });
    expect(auth.accessToken()).toBe('two');
  });

  it('a failed refresh clears the token', () => {
    let failed = false;
    auth.refresh().subscribe({ error: () => (failed = true) });
    http.expectOne('/api/auth/refresh').flush({}, { status: 401, statusText: 'Unauthorized' });
    expect(failed).toBe(true);
    expect(auth.accessToken()).toBeNull();
  });
});
