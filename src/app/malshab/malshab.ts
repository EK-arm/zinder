import { Component, computed, inject } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService } from '../auth/auth.service';
import { JobsService } from '../shared/jobs.service';

@Component({
  selector: 'app-malshab',
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  templateUrl: './malshab.html',
  styleUrl: './malshab.css',
})
export class Malshab {
  private authService = inject(AuthService);
  private jobsService = inject(JobsService);
  private router = inject(Router);

  currentUser = this.authService.currentUser;

  likesCount = computed(() => {
    const user = this.currentUser();
    if (!user || user.role !== 'Malshab') return 0;
    return this.jobsService.getLikedJobs(user.id).length;
  });

  onLogout() {
    this.authService.logout();
    this.router.navigate(['/login']);
  }
}
