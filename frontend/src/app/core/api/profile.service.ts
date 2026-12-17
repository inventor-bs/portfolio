import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { API_BASE, DEFAULT_LANG } from './api-config';
import { Profile } from './api.models';

@Injectable({ providedIn: 'root' })
export class ProfileService {
  private readonly http = inject(HttpClient);

  get(): Observable<Profile> {
    return this.http.get<Profile>(`${API_BASE}/profile`, { params: { lang: DEFAULT_LANG } });
  }
}
