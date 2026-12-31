import { Component, inject, OnInit, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../auth/auth.service';
import { JobsService } from '../../shared/jobs.service';

@Component({
  selector: 'app-create-job',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './create-job.html',
  styleUrl: './create-job.css',
})
export class CreateJob implements OnInit {
  private authService = inject(AuthService);
  private jobsService = inject(JobsService);
  private router = inject(Router);

  recruiters = this.authService.recruiters;
  currentUser = this.authService.currentUser;
  errorMessage = signal<string>('');

  readonly presetImages = [
    {
      label: 'טכנולוגיה וסייבר',
      url: 'https://unsplash.com',
    },
    {
      label: 'חיל האוויר / הנדסה',
      url: 'https://unsplash.com',
    },
    {
      label: 'יחידת שדה / לוחמה',
      url: 'https://unsplash.com',
    },
  ];

  form = new FormGroup({
    title: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    imageUrl: new FormControl(this.presetImages[0].url, {
      nonNullable: true,
      validators: [Validators.required],
    }),
    location: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    expectations: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    requirements: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    additionalInfo: new FormControl('', { nonNullable: true }),
    assignedRecruiterIds: new FormControl<string[]>([], {
      nonNullable: true,
      validators: [Validators.required],
    }),
  });

  ngOnInit() {
    this.authService.loadRecruiters();
    const user = this.currentUser();
    if (user && user.role === 'Recruiter') {
      this.form.controls.assignedRecruiterIds.setValue([user.id]);
    }
  }

  selectPresetImage(url: string) {
    this.form.controls.imageUrl.setValue(url);
  }

  onRecruiterToggle(recruiterId: string, event: Event) {
    const checked = (event.target as HTMLInputElement).checked;
    const current = this.form.controls.assignedRecruiterIds.value;

    if (checked) {
      this.form.controls.assignedRecruiterIds.setValue([...current, recruiterId]);
    } else {
      this.form.controls.assignedRecruiterIds.setValue(
        current.filter((id) => id !== recruiterId),
      );
    }
  }

  isRecruiterAssigned(recruiterId: string): boolean {
    return this.form.controls.assignedRecruiterIds.value.includes(recruiterId);
  }

  onSubmit() {
    this.errorMessage.set('');
    const user = this.currentUser();
    if (!user || user.role !== 'Recruiter') return;

    if (this.form.invalid || this.form.controls.assignedRecruiterIds.value.length === 0) {
      this.form.markAllAsTouched();
      this.errorMessage.set('נא למלא את כל שדות החובה ולשייך לפחות ממיין אחד');
      return;
    }

    const raw = this.form.getRawValue();
    this.jobsService
      .addJob({
        ...raw,
        additionalInfo: raw.additionalInfo.trim() || undefined,
        createdByRecruiterId: user.id,
      })
      .subscribe({
        next: () => this.router.navigate(['/recruiter/jobs']),
        error: (err) => this.errorMessage.set(err.error?.message ?? 'שגיאה ביצירת היחידה'),
      });
  }
}
