import { Component, computed, effect, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../auth/auth.service';
import { JobsService } from '../../shared/jobs.service';
import { Job } from '../../models/job.model';

@Component({
  selector: 'app-discover',
  imports: [RouterLink],
  templateUrl: './discover.html',
  styleUrl: './discover.css',
})
export class Discover {
  private authService = inject(AuthService);
  private jobsService = inject(JobsService);

  swipeDirection = signal<'left' | 'right' | null>(null);
  isModalOpen = signal<boolean>(false);

  unseenJobs = this.jobsService.unseenJobs;

  currentJob = computed<Job | null>(() => this.unseenJobs()[0] ?? null);
  nextJob = computed<Job | null>(() => this.unseenJobs()[1] ?? null);

  constructor() {
    effect(() => {
      const user = this.authService.currentUser();
      if (user && user.role === 'Malshab') {
        this.jobsService.loadUnseenJobs(user.id);
      }
    });
  }

  openZoomModal() {
    if (this.currentJob()) {
      this.isModalOpen.set(true);
    }
  }

  closeZoomModal() {
    this.isModalOpen.set(false);
  }

  onSwipe(action: 'like' | 'pass') {
    const user = this.authService.currentUser();
    const job = this.currentJob();
    if (!user || !job || this.swipeDirection() !== null) return;

    this.isModalOpen.set(false);
    this.swipeDirection.set(action === 'like' ? 'right' : 'left');

    setTimeout(() => {
      const request$ =
        action === 'like'
          ? this.jobsService.addJobLike(user.id, job.id)
          : this.jobsService.addJobPass(job.id, user.id);

      request$.subscribe({
        next: () => this.swipeDirection.set(null),
        error: () => this.swipeDirection.set(null),
      });
    }, 280);
  }
}
