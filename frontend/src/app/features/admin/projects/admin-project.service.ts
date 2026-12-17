import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map } from 'rxjs';
import { ProjectKind } from '../../../core/api/api.models';

export type ProjectStatus = 'DRAFT' | 'PUBLISHED';

export interface LocalizedText {
  en: string;
  vi: string | null;
}

export interface ProjectLink {
  label: string;
  url: string;
}

export interface ProjectAdmin {
  id: number;
  slug: string;
  title: LocalizedText;
  summary: LocalizedText;
  content: LocalizedText;
  coverImageUrl: string | null;
  repoUrl: string | null;
  liveUrl: string | null;
  kind: ProjectKind;
  featured: boolean;
  status: ProjectStatus;
  startedOn: string | null;
  endedOn: string | null;
  displayOrder: number;
  skillNames: string[];
  links: ProjectLink[];
}

export type ProjectAdminRequest = Omit<ProjectAdmin, 'id'>;

const BASE = '/api/admin/projects';

@Injectable({ providedIn: 'root' })
export class AdminProjectService {
  private readonly http = inject(HttpClient);

  list(): Observable<ProjectAdmin[]> {
    return this.http.get<ProjectAdmin[]>(BASE);
  }

  get(id: number): Observable<ProjectAdmin> {
    return this.http.get<ProjectAdmin>(`${BASE}/${id}`);
  }

  create(body: ProjectAdminRequest): Observable<ProjectAdmin> {
    return this.http.post<ProjectAdmin>(BASE, body);
  }

  update(id: number, body: ProjectAdminRequest): Observable<ProjectAdmin> {
    return this.http.put<ProjectAdmin>(`${BASE}/${id}`, body);
  }

  remove(id: number): Observable<void> {
    return this.http.delete<void>(`${BASE}/${id}`);
  }

  isSlugAvailable(slug: string, excludeId?: number): Observable<boolean> {
    let params = new HttpParams().set('slug', slug);
    if (excludeId !== undefined) {
      params = params.set('excludeId', excludeId);
    }
    return this.http.get<{ available: boolean }>(`${BASE}/slug-available`, { params }).pipe(map((res) => res.available));
  }
}
