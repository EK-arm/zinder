import { inject, Injectable, signal, WritableSignal } from '@angular/core';
import { Job, JobLike, JobPass } from '../models/job.model';
import { Malshab } from '../models/user.model';
import jobData from '../data/jobs.json';
import { AuthService } from '../auth/auth.service';

export type ActionResult<T = void> = {
  success: boolean;
  error?: string;
  data?: T;
};

@Injectable({ providedIn: 'root' })
export class JobsService {
  private readonly JOBS_KEY = 'jobs';
  private readonly JOB_LIKES_KEY = 'jobLikes';
  private readonly JOB_PASSES_KEY = 'jobPasses';

  private authService = inject(AuthService);

  private _jobs = signal<Job[]>(this.loadFromStorage(this.JOBS_KEY, jobData as Job[]));
  jobs = this._jobs.asReadonly();

  private _jobLikes = signal<JobLike[]>(this.loadFromStorage(this.JOB_LIKES_KEY, []));
  jobLikes = this._jobLikes.asReadonly();

  private _jobPasses = signal<JobPass[]>(this.loadFromStorage(this.JOB_PASSES_KEY, []));
  jobPasses = this._jobPasses.asReadonly();

  constructor() {
    this.save();
  }

  // --- GENERIC HELPERS ---

  private loadFromStorage<T>(key: string, fallback: T): T {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  }

  private addItem<T>(
    targetSignal: WritableSignal<T[]>,
    newItem: T,
    isDuplicate: (existing: T) => boolean,
    duplicateError: string,
  ): ActionResult<T> {
    if (targetSignal().some(isDuplicate)) {
      return { success: false, error: duplicateError };
    }
    targetSignal.update((list) => [...list, newItem]);
    this.save();
    return { success: true, data: newItem };
  }

  // --- CREATE & SWIPE ACTIONS ---

  addJob(newJobData: Omit<Job, 'id' | 'createdAt'>): ActionResult<Job> {
    const newJob: Job = {
      id: String(crypto.randomUUID()),
      createdAt: new Date().toISOString(),
      ...newJobData,
    };

    return this.addItem(
      this._jobs,
      newJob,
      (job) => job.title.trim() === newJob.title.trim(),
      'קיימת יחידה כזאת',
    );
  }

  addJobLike(malshabId: string, jobId: string): ActionResult<JobLike> {
    const userLikesCount = this._jobLikes().filter((l) => l.malshabId === malshabId).length;

    const newJobLike: JobLike = {
      id: String(crypto.randomUUID()),
      malshabId,
      jobId,
      rank: userLikesCount + 1,
      likedAt: new Date().toISOString(),
    };

    return this.addItem(
      this._jobLikes,
      newJobLike,
      (like) => like.malshabId === malshabId && like.jobId === jobId,
      'כבר בחרת ביחידה הזאת',
    );
  }

  addJobPass(jobId: string, malshabId: string): ActionResult<JobPass> {
    const newJobPass: JobPass = { jobId, malshabId };

    return this.addItem(
      this._jobPasses,
      newJobPass,
      (pass) => pass.jobId === jobId && pass.malshabId === malshabId,
      'כבר דילגת על היחידה הזאת',
    );
  }

  addRecruiter(jobId: string, recruiterId: string): ActionResult {
    const job = this._jobs().find((j) => j.id === jobId);
    if (!job) return { success: false, error: 'לא קיימת יחידה כזאת' };

    const recruiter = this.authService.recruiters().find((r) => r.id === recruiterId);
    if (!recruiter) return { success: false, error: 'אין ממיין כזה' };

    if (job.assignedRecruiterIds.includes(recruiterId)) {
      return { success: false, error: 'הממיין כבר משויך ליחידה הזאת' };
    }

    this._jobs.update((list) =>
      list.map((j) =>
        j.id === jobId
          ? { ...j, assignedRecruiterIds: [...j.assignedRecruiterIds, recruiterId] }
          : j,
      ),
    );
    this.save();
    return { success: true };
  }

  // --- MALSHAB QUERIES & RANKING ---

  getUnseenJobs(malshabId: string): ActionResult<Job[]> {
    const malshab = this.authService.malshabim().find((m) => m.id === malshabId);
    if (!malshab) return { success: false, error: 'לא קיים מלשב כזה' };

    const unseenJobs = this._jobs().filter(
      (job) =>
        !this._jobLikes().some((like) => like.jobId === job.id && like.malshabId === malshabId) &&
        !this._jobPasses().some((pass) => pass.jobId === job.id && pass.malshabId === malshabId),
    );

    return { success: true, data: unseenJobs };
  }

  getLikedJobs(malshabId: string): { like: JobLike; job: Job }[] {
    return this._jobLikes()
      .filter((like) => like.malshabId === malshabId)
      .sort((a, b) => a.rank - b.rank)
      .map((like) => {
        const job = this._jobs().find((j) => j.id === like.jobId);
        return job ? { like, job } : null;
      })
      .filter((entry): entry is { like: JobLike; job: Job } => entry !== null);
  }

  moveLikeRank(malshabId: string, jobId: string, direction: 'up' | 'down'): void {
    const userLikes = this._jobLikes()
      .filter((l) => l.malshabId === malshabId)
      .sort((a, b) => a.rank - b.rank);

    const index = userLikes.findIndex((l) => l.jobId === jobId);
    const targetIndex = direction === 'up' ? index - 1 : index + 1;

    if (index === -1 || targetIndex < 0 || targetIndex >= userLikes.length) return;

    const reordered = [...userLikes];
    [reordered[index], reordered[targetIndex]] = [reordered[targetIndex], reordered[index]];

    const normalized = reordered.map((like, idx) => ({ ...like, rank: idx + 1 }));
    const others = this._jobLikes().filter((l) => l.malshabId !== malshabId);

    this._jobLikes.set([...others, ...normalized]);
    this.save();
  }

  removeLike(malshabId: string, jobId: string): void {
    const remaining = this._jobLikes()
      .filter((l) => l.malshabId === malshabId && l.jobId !== jobId)
      .sort((a, b) => a.rank - b.rank)
      .map((like, idx) => ({ ...like, rank: idx + 1 }));

    const others = this._jobLikes().filter((l) => l.malshabId !== malshabId);

    this._jobLikes.set([...others, ...remaining]);
    this.save();
  }

  // --- RECRUITER QUERIES ---

  getRecruiterJobs(recruiterId: string): Job[] {
    return this._jobs().filter((job) => job.assignedRecruiterIds.includes(recruiterId));
  }

  getJobApplicants(jobId: string): { malshab: Malshab; rank: number; likedAt: string }[] {
    const malshabim = this.authService.malshabim();

    return this._jobLikes()
      .filter((like) => like.jobId === jobId)
      .sort((a, b) => a.rank - b.rank)
      .map((like) => {
        const malshab = malshabim.find((m) => m.id === like.malshabId);
        return malshab ? { malshab, rank: like.rank, likedAt: like.likedAt } : null;
      })
      .filter(
        (entry): entry is { malshab: Malshab; rank: number; likedAt: string } => entry !== null,
      );
  }

  // --- PERSISTENCE ---

  save(): void {
    localStorage.setItem(this.JOBS_KEY, JSON.stringify(this._jobs()));
    localStorage.setItem(this.JOB_LIKES_KEY, JSON.stringify(this._jobLikes()));
    localStorage.setItem(this.JOB_PASSES_KEY, JSON.stringify(this._jobPasses()));
  }
}
