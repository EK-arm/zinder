export type UserRole = 'Malshab' | 'Recruiter';

export interface Malshab {
  id: string;
  role: 'Malshab';
  personalNumber: string;
  firstName: string;
  lastName: string;
  email: string;
  phoneNumber: string;
  password: string;
  education: 'highschool' | 'bachelor' | 'masters' | 'none' | 'other';
  field: 'computers' | 'medicine' | 'math' | 'physics' | 'other';
  grade: number;
  bio?: string;
  strongSkills?: string[];
  weakSkills?: string[];
}

export interface Recruiter {
  id: string;
  role: 'Recruiter';
  personalNumber: string;
  firstName: string;
  lastName: string;
  email: string;
  password: string;
}

export type AppUser = Malshab | Recruiter;
