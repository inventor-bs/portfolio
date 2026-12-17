import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { API_BASE } from './api-config';
import { Skill } from './api.models';

@Injectable({ providedIn: 'root' })
export class SkillService {
  private readonly http = inject(HttpClient);

  list(): Observable<Skill[]> {
    return this.http.get<Skill[]>(`${API_BASE}/skills`);
  }
}
