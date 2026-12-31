import { Component, effect, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../auth/auth.service';
import { JobsService } from '../../shared/jobs.service';
import { Job } from '../../models/job.model';
import { Malshab } from '../../models/user.model';

@Component({
  selector: 'app-assigned-jobs',
  imports: [RouterLink],
  templateUrl: './assigned-jobs.html',
  styleUrl: './assigned-jobs.css',
})
export class AssignedJobs {
  private authService = inject(AuthService);
  private jobsService = inject(JobsService);
  private router = inject(Router);

  currentUser = this.authService.currentUser;

  selectedJob = signal<Job | null>(null);
  inspectedMalshab = signal<{ malshab: Malshab; rank: number } | null>(null);

  assignedJobs = this.jobsService.recruiterJobs;
  interestedCandidates = this.jobsService.jobApplicants;

  readonly educationLabels: Record<string, string> = {
    highschool: 'תיכון / בגרות',
    bachelor: 'תואר ראשון',
    masters: 'תואר שני',
    none: 'ללא השכלה פורמלית',
    other: 'אחר',
  };

  readonly fieldLabels: Record<string, string> = {
    computers: 'מדעי המחשב / תוכנה',
    medicine: 'רפואה',
    math: 'מתמטיקה',
    physics: 'פיזיקה',
    other: 'אחר',
  };

  readonly qualityLabels: Record<string, string> = {
    teamwork: 'עבודת צוות',
    leadership: 'מנהיגות והובלה',
    creativity: 'חשיבה יצירתית',
    self_learning: 'למידה עצמאית',
    time_management: 'ניהול זמן',
    communication: 'תקשורת בין-אישית',
    problem_solving: 'פתרון בעיות',
    work_ethic: 'מוסר עבודה גבוה',
    perfectionism: 'פרפקציוניזם',
    public_speaking: 'דיבור מול קהל',
    delegation: 'האצלת סמכויות',
    impatience: 'חוסר סבלנות',
    stress_management: 'עבודה תחת לחץ',
    saying_no: 'קושי לומר לא',
    overthinking: 'ניתוח יתר',
    detail_focus: 'התמקדות יתר בפרטים',
  };

  constructor() {
    effect(() => {
      const user = this.currentUser();
      if (user && user.role === 'Recruiter') {
        this.jobsService.loadRecruiterJobs(user.id);
      }
    });
  }

  getApplicantCount(jobId: string): number {
    return this.selectedJob()?.id === jobId ? this.interestedCandidates().length : 0;
  }

  selectJob(job: Job) {
    this.selectedJob.set(job);
    this.jobsService.loadJobApplicants(job.id);
  }

  openCandidateModal(malshab: Malshab, rank: number) {
    this.inspectedMalshab.set({ malshab, rank });
  }

  closeCandidateModal() {
    this.inspectedMalshab.set(null);
  }

  onLogout() {
    this.authService.logout();
    this.router.navigate(['/login']);
  }
}
