import { Component, inject, signal } from '@angular/core';
import { FormControl, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { AuthService } from '../auth.service';

@Component({
  imports: [ReactiveFormsModule],
  selector: 'app-login',
  styleUrl: './login.css',
  templateUrl: './login.html',
})
export class Login {
  form = new FormGroup({
    personalNumber: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.pattern('^[0-9]+$')],
    }),
    password: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required],
    }),
  });

  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private authService = inject(AuthService);

  errorMessage = signal<string>('');

  onSubmit() {
    this.errorMessage.set('');

    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const { personalNumber, password } = this.form.getRawValue();
    this.authService.validateLogin(personalNumber, password).subscribe({
      next: (result) => {
        this.router.navigate([result.user.role === 'Recruiter' ? '/recruiter' : '/malshab']);
      },
      error: () => {
        this.errorMessage.set('כניסה נכשלה: מספר אישי או סיסמה שגויים');
      },
    });
  }

  onSignup() {
    this.router.navigate(['..', 'signup'], { relativeTo: this.route });
  }
}
