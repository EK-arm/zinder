import { computed, Injectable, signal } from '@angular/core';
import { Malshab, Recruiter, type AppUser } from '../models/user.model';
import malshabList from '../data/malshabim.json';
import recruiterList from '../data/recruiters.json';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly USERS_KEY = 'malshabim';
  private readonly ADMINS_KEY = 'recruiters';
  private readonly CURRENT_USER_KEY = 'currentUser';

  private _malshabim = signal<Malshab[]>(malshabList as Malshab[]);
  public readonly malshabim = computed<Malshab[]>(() => this._malshabim());

  private _recruiters = signal<Recruiter[]>(recruiterList as Recruiter[]);
  public readonly recruiters = computed<Recruiter[]>(() => this._recruiters());

  private _currentUser = signal<AppUser | null>(null);
  currentUser = this._currentUser.asReadonly();

  constructor() {
    const savedMalshabim = localStorage.getItem(this.USERS_KEY);
    if (savedMalshabim) {
      this._malshabim.set(JSON.parse(savedMalshabim));
    } else {
      this.save();
    }

    const savedRecruiters = localStorage.getItem(this.ADMINS_KEY);
    if (savedRecruiters) {
      this._recruiters.set(JSON.parse(savedRecruiters));
    } else {
      this.save();
    }

    const savedUser = localStorage.getItem(this.CURRENT_USER_KEY);
    if (savedUser) {
      this._currentUser.set(JSON.parse(savedUser));
    }
  }

  addMalshab(formData: Omit<Malshab, 'id' | 'role'>): { success: boolean; error?: string } {
    const newMalshab: Malshab = { id: String(crypto.randomUUID()), role: 'Malshab', ...formData };
    const existsInMalshabim = this._malshabim().some(
      (m) => m.personalNumber === newMalshab.personalNumber,
    );
    const existsInRecruiters = this._recruiters().some(
      (r) => r.personalNumber === newMalshab.personalNumber,
    );
    if (existsInMalshabim || existsInRecruiters) {
      return { success: false, error: 'מספר אישי זה כבר קיים במערכת' };
    }

    this._malshabim.update((list) => [...list, newMalshab]);
    this.setCurrentUser(newMalshab);
    this.save();
    return { success: true };
  }

  validateLogin(personalNumber: string, password: string) {
    return (
      this.validateMalshab(personalNumber, password) ||
      this.validateRecruiter(personalNumber, password)
    );
  }

  private validateMalshab(personalNumber: string, password: string) {
    const foundUser = this._malshabim().find(
      (malshab) => malshab.personalNumber === personalNumber && malshab.password === password,
    );
    if (foundUser) {
      this.setCurrentUser(foundUser);
      return true;
    }
    return false;
  }

  validateRecruiter(personalNumber: string, password: string) {
    const foundUser = this._recruiters().find(
      (recruiter) => recruiter.personalNumber === personalNumber && recruiter.password === password,
    );
    if (foundUser) {
      this.setCurrentUser(foundUser);
      return true;
    }
    return false;
  }

  updateMalshab(updatedMalshab: Malshab): void {
    this._malshabim.update((list) =>
      list.map((m) => (m.id === updatedMalshab.id ? updatedMalshab : m)),
    );
    this.setCurrentUser(updatedMalshab);
    this.save();
  }

  logout() {
    this._currentUser.set(null);
    localStorage.removeItem(this.CURRENT_USER_KEY);
    this.save();
  }

  private setCurrentUser(user: AppUser) {
    this._currentUser.set(user);
    localStorage.setItem(this.CURRENT_USER_KEY, JSON.stringify(user));
  }

  private save() {
    localStorage.setItem(this.USERS_KEY, JSON.stringify(this._malshabim()));
    localStorage.setItem(this.ADMINS_KEY, JSON.stringify(this._recruiters()));
  }
}
