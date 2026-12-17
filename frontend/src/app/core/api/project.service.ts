import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { API_BASE, DEFAULT_LANG } from './api-config';
import { ProjectDetail, ProjectFilter, ProjectSummary } from './api.models';

@Injectable({ providedIn: 'root' })
export class ProjectService {
  private readonly http = inject(HttpClient);

  list(filter: ProjectFilter = {}): Observable<ProjectSummary[]> {
    let params = new HttpParams().set('lang', DEFAULT_LANG);
    if (filter.q) {
      params = params.set('q', filter.q);
    }
    if (filter.tag) {
      params = params.set('tag', filter.tag);
    }
    if (filter.featured !== undefined) {
      params = params.set('featured', filter.featured);
    }
    if (filter.kind) {
      params = params.set('kind', filter.kind);
    }
    return this.http.get<ProjectSummary[]>(`${API_BASE}/projects`, { params });
  }

  get(slug: string): Observable<ProjectDetail> {
    return this.http.get<ProjectDetail>(`${API_BASE}/projects/${encodeURIComponent(slug)}`, {
      params: { lang: DEFAULT_LANG },
    });
  }
}
