import { Component, effect, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../auth/auth.service';
import { JobsService } from '../../shared/jobs.service';
import { Job } from '../../models/job.model';

@Component({
  selector: 'app-likes',
  imports: [RouterLink],
  templateUrl: './likes.html',
  styleUrl: './likes.css',
})
export class Likes {
  private authService = inject(AuthService);
  private jobsService = inject(JobsService);

  selectedJob = signal<Job | null>(null);
  likedJobs = this.jobsService.likedJobs;

  constructor() {
    effect(() => {
      const user = this.authService.currentUser();
      if (user && user.role === 'Malshab') {
        this.jobsService.loadLikedJobs(user.id);
      }
    });
  }

  onMoveRank(jobId: string, direction: 'up' | 'down', event: Event) {
    event.stopPropagation();
    const user = this.authService.currentUser();
    if (!user) return;
    this.jobsService.moveLikeRank(user.id, jobId, direction).subscribe();
  }

  onRemoveLike(jobId: string, event: Event) {
    event.stopPropagation();
    const user = this.authService.currentUser();
    if (!user) return;

    this.jobsService.removeLike(user.id, jobId).subscribe(() => {
      if (this.selectedJob()?.id === jobId) {
        this.selectedJob.set(null);
      }
    });
  }

  openJobModal(job: Job) {
    this.selectedJob.set(job);
  }

  closeJobModal() {
    this.selectedJob.set(null);
  }
}
