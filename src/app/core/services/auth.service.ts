import { Injectable, computed, inject, signal } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { SessionState } from '../models/portal.models';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  readonly session = signal<SessionState>({ csrf: '', username: '', role: 'ANONYMOUS' });
  readonly isAuthenticated = computed(() => !!this.session().username);
  readonly csrfToken = computed(() => this.session().csrf);

  async refreshSession(): Promise<SessionState> {
    const state = await firstValueFrom(this.http.get<SessionState>('/api/session', { withCredentials: true }));
    this.session.set(state);
    return state;
  }

  async loginStudent(username: string, password: string): Promise<SessionState> {
    const body = new URLSearchParams();
    body.set('username', username);
    body.set('password', password);
    await firstValueFrom(
      this.http.post('/login', body.toString(), {
        headers: new HttpHeaders({ 'Content-Type': 'application/x-www-form-urlencoded' }),
        withCredentials: true,
        responseType: 'text'
      })
    );
    return this.refreshSession();
  }

  async registerStudent(username: string, password: string, rollNumber: string): Promise<{ message: string; status: string }> {
    return firstValueFrom(
      this.http.post<{ message: string; status: string }>(
        '/api/register',
        { username, password, rollNumber },
        { withCredentials: true }
      )
    );
  }

  async loginStaff(staffId: string, passcode: string, role: 'DEAN' | 'FINANCE'): Promise<SessionState> {
    await firstValueFrom(
      this.http.post('/api/staff-login', { staffId, passcode, role }, { withCredentials: true })
    );
    return this.refreshSession();
  }

  async logout(): Promise<void> {
    await firstValueFrom(this.http.post('/logout', {}, { withCredentials: true, responseType: 'text' }));
    await this.refreshSession();
  }
}
