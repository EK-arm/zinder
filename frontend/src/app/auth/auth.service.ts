import { computed, inject, Injectable, PLATFORM_ID, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { tap } from 'rxjs';
import { Malshab, Recruiter, type AppUser } from '../models/user.model';
import malshabList from '../data/malshabim.json';
import recruiterList from '../data/recruiters.json';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly CURRENT_USER_KEY = 'currentUser';
  private readonly ACCESS_TOKEN_KEY = 'accessToken';
  private readonly BASE_URL = 'http://localhost:3000/';

  private readonly httpClient = inject(HttpClient);
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));

  private _malshabim = signal<Malshab[]>(malshabList as Malshab[]);
  public readonly malshabim = computed<Malshab[]>(() => this._malshabim());

  private _recruiters = signal<Recruiter[]>(recruiterList as Recruiter[]);
  public readonly recruiters = computed<Recruiter[]>(() => this._recruiters());

  private _currentUser = signal<AppUser | null>(null);
  currentUser = this._currentUser.asReadonly();

  private _accessToken = signal<string | null>(null);
  accessToken = this._accessToken.asReadonly();

  constructor() {
    if (this.isBrowser) {
      const savedUser = localStorage.getItem(this.CURRENT_USER_KEY);
      if (savedUser) {
        this._currentUser.set(JSON.parse(savedUser));
      }
      const savedToken = localStorage.getItem(this.ACCESS_TOKEN_KEY);
      if (savedToken) {
        this._accessToken.set(JSON.parse(savedToken));
      }
    }
  }

  loadRecruiters() {
    if (this.isBrowser) {
      this.httpClient
        .request<Recruiter[]>('GET', this.BASE_URL + 'users/recruiters')
        .subscribe((list) => this._recruiters.set(list));
    }
  }

  addMalshab(formData: Omit<Malshab, 'id' | 'role'>) {
    return this.httpClient
      .request<{ user: AppUser, accessToken: string }>('POST', this.BASE_URL + 'auth/signup', {
        body: { role: 'Malshab', ...formData },
      })
      .pipe(tap((result) => {
        this.setCurrentUser(result.user);
        this.setAccessToken(result.accessToken);
      }));
  }

  validateLogin(personalNumber: string, password: string) {
    return this.httpClient
      .request<{ user: AppUser, accessToken: string }>('POST', this.BASE_URL + 'auth/login', {
        body: { personalNumber, password },
      })
      .pipe(tap((result) => {
        this.setCurrentUser(result.user);
        this.setAccessToken(result.accessToken);
      }));
  }

  updateMalshab(updatedMalshab: Malshab) {
    const { id, role, password, personalNumber, ...body } = updatedMalshab;
    console.log(body);

    return this.httpClient
      .request<Malshab>('PATCH', this.BASE_URL + 'users/malshabim/' + id, { body })
      .pipe(tap((savedUser) => this.setCurrentUser(savedUser)));
  }

  logout() {
    this._currentUser.set(null);
    this._accessToken.set(null);
    if (this.isBrowser) {
      localStorage.removeItem(this.CURRENT_USER_KEY);
      localStorage.removeItem(this.ACCESS_TOKEN_KEY);
    }
  }

  private setCurrentUser(user: AppUser) {
    this._currentUser.set(user);
    if (this.isBrowser) {
      localStorage.setItem(this.CURRENT_USER_KEY, JSON.stringify(user));
    }
  }

  private setAccessToken(token: string) {
    this._accessToken.set(token);
    if (this.isBrowser) {
      localStorage.setItem(this.ACCESS_TOKEN_KEY, JSON.stringify(token));
    }
  }
}
