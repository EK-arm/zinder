import { Component, inject, OnInit, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { AuthService } from '../../auth/auth.service';
import { Malshab } from '../../models/user.model';

@Component({
  selector: 'app-profile',
  imports: [ReactiveFormsModule],
  templateUrl: './profile.html',
  styleUrl: './profile.css',
})
export class Profile implements OnInit {
  private authService = inject(AuthService);

  currentUser = this.authService.currentUser;
  savedSuccess = signal<boolean>(false);

  readonly MAX_SELECTIONS = 3;

  readonly strongQualities = [
    { value: 'teamwork', label: 'עבודת צוות' },
    { value: 'leadership', label: 'מנהיגות והובלה' },
    { value: 'creativity', label: 'חשיבה יצירתית' },
    { value: 'self_learning', label: 'למידה עצמאית' },
    { value: 'time_management', label: 'ניהול זמן' },
    { value: 'communication', label: 'תקשורת בין-אישית' },
    { value: 'problem_solving', label: 'פתרון בעיות' },
    { value: 'work_ethic', label: 'מוסר עבודה גבוה' },
  ];

  readonly weakQualities = [
    { value: 'perfectionism', label: 'פרפקציוניזם' },
    { value: 'public_speaking', label: 'דיבור מול קהל' },
    { value: 'delegation', label: 'האצלת סמכויות' },
    { value: 'impatience', label: 'חוסר סבלנות' },
    { value: 'stress_management', label: 'עבודה תחת לחץ' },
    { value: 'saying_no', label: 'קושי לומר לא' },
    { value: 'overthinking', label: 'ניתוח יתר' },
    { value: 'detail_focus', label: 'התמקדות יתר בפרטים' },
  ];

  form = new FormGroup({
    firstName: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    lastName: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    email: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.email],
    }),
    phoneNumber: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.pattern('^[0-9-]+$')],
    }),
    education: new FormControl<Malshab['education']>('highschool', {
      nonNullable: true,
      validators: [Validators.required],
    }),
    field: new FormControl<Malshab['field']>('computers', {
      nonNullable: true,
      validators: [Validators.required],
    }),
    grade: new FormControl(0, {
      nonNullable: true,
      validators: [Validators.required, Validators.min(0), Validators.max(100)],
    }),
    bio: new FormControl('', { nonNullable: true }),
    strongSkills: new FormControl<string[]>([], { nonNullable: true }),
    weakSkills: new FormControl<string[]>([], { nonNullable: true }),
  });

  ngOnInit() {
    const user = this.currentUser();
    if (user && user.role === 'Malshab') {
      this.form.patchValue({
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        phoneNumber: user.phoneNumber,
        education: user.education,
        field: user.field,
        grade: user.grade,
        bio: user.bio ?? '',
        strongSkills: user.strongSkills ?? [],
        weakSkills: user.weakSkills ?? [],
      });
    }
  }

  onQualityToggle(controlName: 'strongSkills' | 'weakSkills', value: string, event: Event) {
    const checkbox = event.target as HTMLInputElement;
    const control = this.form.controls[controlName];
    const current = control.value;

    if (checkbox.checked) {
      if (current.length < this.MAX_SELECTIONS) {
        control.setValue([...current, value]);
      } else {
        checkbox.checked = false;
      }
    } else {
      control.setValue(current.filter((item) => item !== value));
    }
  }

  isQualityChecked(controlName: 'strongSkills' | 'weakSkills', value: string): boolean {
    return this.form.controls[controlName].value.includes(value);
  }

  isQualityDisabled(controlName: 'strongSkills' | 'weakSkills', value: string): boolean {
    const current = this.form.controls[controlName].value;
    return !current.includes(value) && current.length >= this.MAX_SELECTIONS;
  }

  onSave() {
    this.savedSuccess.set(false);
    const user = this.currentUser();
    if (!user || user.role !== 'Malshab') return;

    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const raw = this.form.getRawValue();
    this.authService.updateMalshab({
      ...user,
      ...raw,
      grade: Number(raw.grade),
    })
    .subscribe({
        next: () => this.savedSuccess.set(true),
        error: (err) => console.error('Failed to update profile:', err),
      });

    setTimeout(() => this.savedSuccess.set(false), 3000);
  }
}
