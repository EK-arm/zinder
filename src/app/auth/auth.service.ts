import { computed, Injectable, signal } from '@angular/core';
import { Malshab } from '../models/user.model';
import malshabList from '../data/malshabim.json';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private _malshabim = signal<Malshab[]>(malshabList as Malshab[]);
  public readonly malshabim = computed<Malshab[]>(() => this._malshabim());

  private _currentUser = signal<Malshab | null>(null);
  currentUser = this._currentUser.asReadonly();

  addMalshab(formData: Omit<Malshab, 'id' | 'role'>): { success: boolean; error?: string } {
    const newMalshab: Malshab = { id: String(crypto.randomUUID()), role: 'Malshab', ...formData };
    if (
      this._malshabim().find((malshab) => malshab.personalNumber === newMalshab.personalNumber) !==
      undefined
    )
      return { success: false, error: 'User already exists' };
    this._malshabim.update((list) => [...list, newMalshab]);
    this._currentUser.set(newMalshab);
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
      this._currentUser.set(foundUser);
      return true;
    }
    return false;
  }

  logout() {
    this._currentUser.set(null);
  }
}
