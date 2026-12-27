import { inject, Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { tap } from 'rxjs';
import { Job, JobLike } from '../models/job.model';
import { Malshab } from '../models/user.model';

export interface RankedJobItem {
  like: JobLike;
  job: Job;
}

export interface JobApplicantItem {
  malshab: Malshab;
  rank: number;
  likedAt: string;
}

@Injectable({ providedIn: 'root' })
export class JobsService {
  private readonly httpClient = inject(HttpClient);
  private readonly BASE_URL = 'http://localhost:3000/';

  // Reactive Signals for UI Components
  private _unseenJobs = signal<Job[]>([]);
  readonly unseenJobs = this._unseenJobs.asReadonly();

  private _likedJobs = signal<RankedJobItem[]>([]);
  readonly likedJobs = this._likedJobs.asReadonly();

  private _recruiterJobs = signal<Job[]>([]);
  readonly recruiterJobs = this._recruiterJobs.asReadonly();

  private _jobApplicants = signal<JobApplicantItem[]>([]);
  readonly jobApplicants = this._jobApplicants.asReadonly();

  // --- CREATE & SWIPE ACTIONS ---

  addJob(newJobData: Omit<Job, 'id' | 'createdAt'>) {
    return this.httpClient
      .post<Job>(this.BASE_URL + 'jobs', newJobData)
      .pipe(tap((created) => this._recruiterJobs.update((list) => [created, ...list])));
  }

  addJobLike(malshabId: string, jobId: string) {
    return this.httpClient
      .post<JobLike>(this.BASE_URL + `jobs/${jobId}/like`, { malshabId })
      .pipe(
        tap(() => {
          this._unseenJobs.update((list) => list.filter((j) => j.id !== jobId));
          this.loadLikedJobs(malshabId);
        }),
      );
  }

  addJobPass(jobId: string, malshabId: string) {
    return this.httpClient
      .post(this.BASE_URL + `jobs/${jobId}/pass`, { malshabId })
      .pipe(
        tap(() => {
          this._unseenJobs.update((list) => list.filter((j) => j.id !== jobId));
        }),
      );
  }

  addRecruiter(jobId: string, recruiterId: string) {
    return this.httpClient.post(this.BASE_URL + `jobs/${jobId}/assignments`, { recruiterId });
  }

  // --- MALSHAB QUERIES & RANKING ---

  loadUnseenJobs(malshabId: string) {
    this.httpClient
      .get<Job[]>(this.BASE_URL + 'jobs', {
        params: { unseenForMalshabId: malshabId },
      })
      .subscribe((jobs) => this._unseenJobs.set(jobs));
  }

  loadLikedJobs(malshabId: string) {
    this.httpClient
      .get<RankedJobItem[]>(this.BASE_URL + `malshabim/${malshabId}/likes`)
      .subscribe((items) => this._likedJobs.set(items));
  }

  moveLikeRank(malshabId: string, jobId: string, direction: 'up' | 'down') {
    return this.httpClient
      .patch<RankedJobItem[]>(this.BASE_URL + `malshabim/${malshabId}/likes/rank`, {
        jobId: jobId,
        direction: direction,
      })
      .pipe(tap((updatedList) => this._likedJobs.set(updatedList)));
  }

  removeLike(malshabId: string, jobId: string) {
    return this.httpClient
      .delete(this.BASE_URL + `malshabim/${malshabId}/likes/${jobId}`)
      .pipe(tap(() => this.loadLikedJobs(malshabId)));
  }

  // --- RECRUITER QUERIES ---

  loadRecruiterJobs(recruiterId: string) {
    this.httpClient
      .get<Job[]>(this.BASE_URL + 'jobs', {
        params: { recruiterId },
      })
      .subscribe((jobs) => this._recruiterJobs.set(jobs));
  }

  loadJobApplicants(jobId: string) {    
    this.httpClient
      .get<JobApplicantItem[]>(this.BASE_URL + `jobs/${jobId}/applicants`)
      .subscribe((applicants) => this._jobApplicants.set(applicants));
  }
  
}
