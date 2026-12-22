import { Component, inject } from '@angular/core';
import { FormControl, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';

export interface QualityOption {
  value: string;
  label: string;
}

@Component({
  imports: [ReactiveFormsModule],
  selector: 'app-signup',
  styleUrl: './signup.css',
  templateUrl: './signup.html',
})
export class Signup {
  private router = inject(Router);
  private route = inject(ActivatedRoute);

  readonly MAX_SELECTIONS = 3;

  readonly strongQualities: QualityOption[] = [
    { value: 'teamwork', label: 'עבודת צוות' },
    { value: 'leadership', label: 'מנהיגות והובלה' },
    { value: 'creativity', label: 'חשיבה יצירתית' },
    { value: 'self_learning', label: 'למידה עצמאית' },
    { value: 'time_management', label: 'ניהול זמן' },
    { value: 'communication', label: 'תקשורת בין-אישית' },
    { value: 'problem_solving', label: 'פתרון בעיות' },
    { value: 'work_ethic', label: 'מוסר עבודה גבוה' },
  ];

  readonly weakQualities: QualityOption[] = [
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
    personalNumber: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required],
    }),
    firstName: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required],
    }),
    lastName: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required],
    }),
    phoneNumber: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required],
    }),
    email: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.email],
    }),
    education: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required],
    }),
    field: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required],
    }),
    grade: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required],
    }),
    password: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required],
    }),
    confirmPassword: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required],
    }),
    bio: new FormControl('', {
      nonNullable: true,
    }),
    strongSkills: new FormControl<string[]>([], {
      nonNullable: true,
    }),
    weakSkills: new FormControl<string[]>([], {
      nonNullable: true,
    }),
  });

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

  onBackToLogin() {
    this.router.navigate(['..', 'login'], { relativeTo: this.route });
  }

  onSubmit() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    console.log('Signup payload:', this.form.getRawValue());
  }
}
