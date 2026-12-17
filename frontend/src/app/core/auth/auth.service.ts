import { HttpClient } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { Observable, catchError, finalize, map, of, shareReplay, tap } from 'rxjs';

interface TokenResponse {
  accessToken: string;
  expiresIn: number;
}

const AUTH_API = '/api/auth';

/**
 * The access token lives only in memory so a script injected into the page cannot read it from storage;
 * the HttpOnly refresh cookie restores it after a reload.
 */
@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly token = signal<string | null>(null);
  private refreshInFlight: Observable<string> | null = null;

  readonly accessToken = this.token.asReadonly();
  readonly isLoggedIn = computed(() => this.token() !== null);

  login(email: string, password: string): Observable<void> {
    return this.http
      .post<TokenResponse>(`${AUTH_API}/login`, { email, password })
      .pipe(map((res) => this.token.set(res.accessToken)));
  }

  /** Callers that ask while a refresh is running get the same request: the server rotates the cookie, so a second call would fail. */
  refresh(): Observable<string> {
    this.refreshInFlight ??= this.http.post<TokenResponse>(`${AUTH_API}/refresh`, null).pipe(
      map((res) => res.accessToken),
      tap({ next: (token) => this.token.set(token), error: () => this.token.set(null) }),
      finalize(() => (this.refreshInFlight = null)),
      shareReplay({ bufferSize: 1, refCount: false }),
    );
    return this.refreshInFlight;
  }

  logout(): Observable<void> {
    return this.http.post<void>(`${AUTH_API}/logout`, null).pipe(
      catchError(() => of(undefined)),
      map(() => this.token.set(null)),
    );
  }
}
