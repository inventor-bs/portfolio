import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { Login } from './login';

describe('Login', () => {
  let http: HttpTestingController;
  let router: Router;

  async function setup(returnUrl?: string) {
    const fixture = TestBed.createComponent(Login);
    if (returnUrl) {
      fixture.componentRef.setInput('returnUrl', returnUrl);
    }
    await fixture.whenStable();
    return fixture;
  }

  async function submit(fixture: Awaited<ReturnType<typeof setup>>, email: string, password: string) {
    const el: HTMLElement = fixture.nativeElement;
    const emailInput = el.querySelector<HTMLInputElement>('input[type=email]')!;
    const passwordInput = el.querySelector<HTMLInputElement>('input[type=password]')!;
    emailInput.value = email;
    emailInput.dispatchEvent(new Event('input'));
    passwordInput.value = password;
    passwordInput.dispatchEvent(new Event('input'));
    el.querySelector<HTMLButtonElement>('button[type=submit]')!.click();
    await fixture.whenStable();
  }

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])] });
    http = TestBed.inject(HttpTestingController);
    router = TestBed.inject(Router);
    vi.spyOn(router, 'navigateByUrl').mockResolvedValue(true);
  });

  afterEach(() => http.verify());

  it('does not call the API while the form is invalid', async () => {
    const fixture = await setup();
    await submit(fixture, 'not-an-email', '');
    http.expectNone('/api/auth/login');
    expect(fixture.nativeElement.textContent).toContain('Enter a valid email');
  });

  it('shows the error from a wrong password', async () => {
    const fixture = await setup();
    await submit(fixture, 'admin@example.com', 'wrong');
    http.expectOne('/api/auth/login').flush({ title: 'Unauthorized' }, { status: 401, statusText: 'Unauthorized' });
    await fixture.whenStable();
    expect(fixture.nativeElement.querySelector('[role=alert]').textContent).toContain('Email or password is incorrect');
    expect(router.navigateByUrl).not.toHaveBeenCalled();
  });

  it('goes to the projects list after login', async () => {
    const fixture = await setup();
    await submit(fixture, 'admin@example.com', 'right');
    http.expectOne('/api/auth/login').flush({ accessToken: 'abc', expiresIn: 900 });
    expect(router.navigateByUrl).toHaveBeenCalledWith('/admin/projects');
  });

  it('goes back to the return url after login', async () => {
    const fixture = await setup('/admin/projects/3');
    await submit(fixture, 'admin@example.com', 'right');
    http.expectOne('/api/auth/login').flush({ accessToken: 'abc', expiresIn: 900 });
    expect(router.navigateByUrl).toHaveBeenCalledWith('/admin/projects/3');
  });

  it('ignores a return url outside the admin area', async () => {
    const fixture = await setup('https://evil.example/');
    await submit(fixture, 'admin@example.com', 'right');
    http.expectOne('/api/auth/login').flush({ accessToken: 'abc', expiresIn: 900 });
    expect(router.navigateByUrl).toHaveBeenCalledWith('/admin/projects');
  });
});
