import { computed, Injectable, signal } from '@angular/core';
import { Malshab } from '../models/user.model';
import malshabList from '../data/malshabim.json';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly USERS_KEY = 'malshabim';
  private readonly CURRENT_USER_KEY = 'currentUser';

  private _malshabim = signal<Malshab[]>(malshabList as Malshab[]);
  public readonly malshabim = computed<Malshab[]>(() => this._malshabim());

  private _currentUser = signal<Malshab | null>(null);
  currentUser = this._currentUser.asReadonly();

  constructor() {
    const savedMalshabim = localStorage.getItem(this.USERS_KEY);
    if (savedMalshabim) {
      this._malshabim.set(JSON.parse(savedMalshabim));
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
    if (
      this._malshabim().find((malshab) => malshab.personalNumber === newMalshab.personalNumber) !==
      undefined
    ) {
      return { success: false, error: 'User already exists' };
    }

    this._malshabim.update((list) => [...list, newMalshab]);
    this.setCurrentUser(newMalshab);
    this.save();
    return { success: true };
  }

  validateLogin(personalNumber: string, password: string) {
    return this.validateMalshab(personalNumber, password); // || this.validateAdmin()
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

  logout() {
    this._currentUser.set(null);
    localStorage.removeItem(this.CURRENT_USER_KEY);
    this.save();
  }

  private setCurrentUser(user: Malshab) {
    this._currentUser.set(user);
    localStorage.setItem(this.CURRENT_USER_KEY, JSON.stringify(user));
  }

  private save() {
    localStorage.setItem(this.USERS_KEY, JSON.stringify(this._malshabim()));
  }
}
