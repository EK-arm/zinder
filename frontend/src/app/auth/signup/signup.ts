import { Component, inject, signal } from '@angular/core';
import {
  FormControl,
  FormGroup,
  Validators,
  ReactiveFormsModule,
  AbstractControl,
} from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { AuthService } from '../auth.service';
import { Malshab } from '../../models/user.model';

export interface QualityOption {
  value: string;
  label: string;
}

function equalValues(controlName1: string, controlName2: string) {
  return (control: AbstractControl) => {
    const val1 = control.get(controlName1)?.value;
    const val2 = control.get(controlName2)?.value;

    if (val1 === val2) {
      return null;
    }

    return { notTheSameValues: true };
  };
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
  private authService = inject(AuthService);

  errorMessage = signal<string>('');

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

  form = new FormGroup(
    {
      personalNumber: new FormControl('', {
        nonNullable: true,
        validators: [Validators.required, Validators.pattern('^[0-9]+$')],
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
        validators: [Validators.required, Validators.pattern('^[0-9]+$')],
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
        validators: [Validators.required, Validators.min(0), Validators.max(100)],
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
    },
    {
      validators: [equalValues('password', 'confirmPassword')],
    },
  );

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
    this.errorMessage.set('');
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const { confirmPassword, grade, education, field, ...rest } = this.form.getRawValue();

    const result = this.authService.addMalshab({
      ...rest,
      grade: Number(grade),
      education: education as Malshab['education'],
      field: field as Malshab['field'],
    });

    if (result.success) {
      this.router.navigate(['..', 'malshab', 'discover'], { relativeTo: this.route });
    } else {
      this.errorMessage.set(result.error ?? 'ההרשמה נכשלה, נסה שוב');
    }
  }
}
