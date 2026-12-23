import { Component, computed, inject, signal } from '@angular/core';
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

  likedJobs = computed(() => {
    const user = this.authService.currentUser();
    if (!user || user.role !== 'Malshab') return [];
    return this.jobsService.getLikedJobs(user.id);
  });

  onMoveRank(jobId: string, direction: 'up' | 'down', event: Event) {
    event.stopPropagation();
    const user = this.authService.currentUser();
    if (!user) return;
    this.jobsService.moveLikeRank(user.id, jobId, direction);
  }

  onRemoveLike(jobId: string, event: Event) {
    event.stopPropagation();
    const user = this.authService.currentUser();
    if (!user) return;
    this.jobsService.removeLike(user.id, jobId);

    if (this.selectedJob()?.id === jobId) {
      this.selectedJob.set(null);
    }
  }

  openJobModal(job: Job) {
    this.selectedJob.set(job);
  }

  closeJobModal() {
    this.selectedJob.set(null);
  }
}
