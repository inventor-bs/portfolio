import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot, Router, RouterStateSnapshot, UrlTree, provideRouter } from '@angular/router';
import { Observable, firstValueFrom, isObservable, of } from 'rxjs';
import { authGuard } from './auth.guard';
import { AuthService } from './auth.service';

describe('authGuard', () => {
  let http: HttpTestingController;

  const run = () => {
    const result = TestBed.runInInjectionContext(() =>
      authGuard({} as ActivatedRouteSnapshot, { url: '/admin/projects' } as RouterStateSnapshot),
    );
    return firstValueFrom(isObservable(result) ? (result as Observable<unknown>) : of(result));
  };

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])] });
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('lets a logged-in admin through', async () => {
    TestBed.inject(AuthService).login('a@b.c', 'x').subscribe();
    http.expectOne('/api/auth/login').flush({ accessToken: 'abc', expiresIn: 900 });
    expect(await run()).toBe(true);
  });

  it('without a token it tries the refresh cookie first', async () => {
    const result = run();
    http.expectOne('/api/auth/refresh').flush({ accessToken: 'abc', expiresIn: 900 });
    expect(await result).toBe(true);
  });

  it('when refresh fails it redirects to login with the return url', async () => {
    const result = run();
    http.expectOne('/api/auth/refresh').flush({}, { status: 401, statusText: 'Unauthorized' });
    const tree = await result;
    expect(tree).toBeInstanceOf(UrlTree);
    expect(TestBed.inject(Router).serializeUrl(tree as UrlTree)).toBe('/admin/login?returnUrl=%2Fadmin%2Fprojects');
  });
});
