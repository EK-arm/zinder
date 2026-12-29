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
  private readonly BASE_URL = 'http://localhost:3000/';

  private readonly httpClient = inject(HttpClient);
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));

  private _malshabim = signal<Malshab[]>(malshabList as Malshab[]);
  public readonly malshabim = computed<Malshab[]>(() => this._malshabim());

  private _recruiters = signal<Recruiter[]>(recruiterList as Recruiter[]);
  public readonly recruiters = computed<Recruiter[]>(() => this._recruiters());

  private _currentUser = signal<AppUser | null>(null);
  currentUser = this._currentUser.asReadonly();

  constructor() {
    if (this.isBrowser) {
      const savedUser = localStorage.getItem(this.CURRENT_USER_KEY);
      if (savedUser) {
        this._currentUser.set(JSON.parse(savedUser));
      }
    }
    this.loadRecruiters();
  }

  loadRecruiters() {
    if (this.isBrowser){
      this.httpClient
        .request<Recruiter[]>('GET', this.BASE_URL + 'users/recruiters')
        .subscribe((list) => this._recruiters.set(list));
    }
  }

  addMalshab(formData: Omit<Malshab, 'id' | 'role'>) {
    return this.httpClient
      .request<Malshab>('POST', this.BASE_URL + 'auth/signup', {
        body: { role: 'Malshab', ...formData },
      })
      .pipe(tap((newUser) => this.setCurrentUser(newUser)));
  }

  validateLogin(personalNumber: string, password: string) {
    return this.httpClient
      .request<AppUser>('POST', this.BASE_URL + 'auth/login', {
        body: { personalNumber, password },
      })
      .pipe(tap((user) => this.setCurrentUser(user)));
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
    if (this.isBrowser) {
      localStorage.removeItem(this.CURRENT_USER_KEY);
    }
  }

  private setCurrentUser(user: AppUser) {
    this._currentUser.set(user);
    if (this.isBrowser) {
      localStorage.setItem(this.CURRENT_USER_KEY, JSON.stringify(user));
    }
  }
}
