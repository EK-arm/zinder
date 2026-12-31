import {
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { and } from '@prisma/orm-family-sql/orm-client';
import { CreateJobDto } from './dto/create.dto.js';
import { AssignJobDto } from './dto/assign.dto.js';
import { SwipeJob } from './dto/swipe.dto.js';
import { UpdateLikeRankDto } from './dto/update.dto.js';

@Injectable()
export class JobsService {
  constructor(private readonly prisma: PrismaService) { }

  private async attachAssignedRecruiters<T extends { id: string }>(jobs: T[]) {
    const allAssignments = await this.prisma.orm.public.JobAssignments.all();
    const allLikes = await this.prisma.orm.public.JobLikes.all();

    return jobs.map((job) => ({
      ...job,
      assignedRecruiterIds: allAssignments
        .filter((a) => a.jobId === job.id)
        .map((a) => a.recruiterId),
      applicantsCount: allLikes.filter((l) => l.jobId === job.id).length,
    }));
  }



  private async ensureJobExists(jobId: string) {
    const job = await this.prisma.orm.public.Jobs.whereUnique({ id: jobId }).first();
    if (!job) throw new NotFoundException('לא קיימת יחידה כזאת');
    return job;
  }

  private async ensureMalshabExists(malshabId: string) {
    const malshab = await this.prisma.orm.public.Malshabim.whereUnique({ id: malshabId }).first();
    if (!malshab) throw new NotFoundException('לא קיים מלש"ב כזה');
    return malshab;
  }

  private async ensureRecruiterExists(recruiterId: string) {
    const recruiter = await this.prisma.orm.public.Recruiters.whereUnique({
      id: recruiterId,
    }).first();
    if (!recruiter) throw new NotFoundException('אין ממיין כזה');
    return recruiter;
  }

  private async ensureRecruiterAssignedToJob(jobId: string, recruiterId: string){
    const assignedJob =  await this.prisma.orm.public.JobAssignments.where({jobId: jobId, recruiterId: recruiterId}).first();
    if (!assignedJob) throw new ForbiddenException('אינך משויך ליחידה זו');
    return assignedJob;
  }

  // --- JOBS & ASSIGNMENTS ---

  async getJobs(recruiterId?: string, unseenForMalshabId?: string) {
    if (recruiterId) {
      const jobs = await this.prisma.orm.public.Jobs.where((job) =>
        job.jobAssignments.some((assignment) => assignment.recruiterId.eq(recruiterId)),
      ).all();
      return this.attachAssignedRecruiters(jobs);
    }

    if (unseenForMalshabId) {
      await this.ensureMalshabExists(unseenForMalshabId);
      const jobs = await this.prisma.orm.public.Jobs.where((job) =>
        and(
          job.jobLikes.none((like) => like.malshabId.eq(unseenForMalshabId)),
          job.jobPasses.none((pass) => pass.malshabId.eq(unseenForMalshabId)),
        ),
      ).all();
      return this.attachAssignedRecruiters(jobs);
    }

    const allJobs = await this.prisma.orm.public.Jobs.all();
    return this.attachAssignedRecruiters(allJobs);
  }

  async createJob(dto: CreateJobDto) {
    const conflict = await this.prisma.orm.public.Jobs.where({ title: dto.title }).first();
    if (conflict) throw new ConflictException('קיימת יחידה כזאת');

    await this.ensureRecruiterExists(dto.createdByRecruiterId);
    for (const recId of dto.assignedRecruiterIds) {
      await this.ensureRecruiterExists(recId);
    }

    const { assignedRecruiterIds, imageUrl, ...jobFields } = dto;
    const createdJob = await this.prisma.orm.public.Jobs.create({
      ...jobFields,
      imageUrl: imageUrl,
    });

    for (const recruiterId of assignedRecruiterIds) {
      await this.prisma.orm.public.JobAssignments.create({
        jobId: createdJob.id,
        recruiterId,
      });
    }

    return {
      ...createdJob,
      assignedRecruiterIds,
    };
  }

  async assignRecruiter(jobId: string, dto: AssignJobDto, recruiterId: string) {
    await this.ensureJobExists(jobId);
    await this.ensureRecruiterExists(dto.recruiterId);
    await this.ensureRecruiterAssignedToJob(jobId, recruiterId)

    const existing = await this.prisma.orm.public.JobAssignments.where((a) =>
      and(a.jobId.eq(jobId), a.recruiterId.eq(dto.recruiterId)),
    ).first();

    if (existing) throw new ConflictException('הממיין כבר משויך ליחידה הזאת');

    await this.prisma.orm.public.JobAssignments.create({
      jobId,
      recruiterId: dto.recruiterId,
    });
    return { success: true };
  }

  // --- SWIPING (LIKE & PASS) ---

  async likeJob(jobId: string, dto: SwipeJob) {
    await this.ensureJobExists(jobId);
    await this.ensureMalshabExists(dto.malshabId);

    const existing = await this.prisma.orm.public.JobLikes.where((l) =>
      and(l.jobId.eq(jobId), l.malshabId.eq(dto.malshabId)),
    ).first();

    if (existing) throw new ConflictException('כבר בחרת ביחידה הזאת');

    const currentLikes = await this.prisma.orm.public.JobLikes.where({
      malshabId: dto.malshabId,
    }).all();

    return await this.prisma.orm.public.JobLikes.create({
      malshabId: dto.malshabId,
      jobId,
      rank: currentLikes.length + 1,
    });
  }

  async passJob(jobId: string, dto: SwipeJob) {
    await this.ensureJobExists(jobId);
    await this.ensureMalshabExists(dto.malshabId);

    const existing = await this.prisma.orm.public.JobPasses.where((p) =>
      and(p.jobId.eq(jobId), p.malshabId.eq(dto.malshabId)),
    ).first();

    if (existing) throw new ConflictException('כבר דילגת על היחידה הזאת');

    await this.prisma.orm.public.JobPasses.create({
      jobId,
      malshabId: dto.malshabId,
    });
    return { success: true };
  }

  // --- MALSHAB LIKES & PRIORITY RANKING ---

  async getLikedJobs(malshabId: string) {
    await this.ensureMalshabExists(malshabId);

    const likes = await this.prisma.orm.public.JobLikes.where({ malshabId }).all();
    const allJobs = await this.attachAssignedRecruiters(
      await this.prisma.orm.public.Jobs.all(),
    );

    return likes
      .sort((a, b) => a.rank - b.rank)
      .map((like) => {
        const job = allJobs.find((j) => j.id === like.jobId);
        return job ? { like, job } : null;
      })
      .filter((item): item is NonNullable<typeof item> => item !== null);
  }

  async moveLikeRank(malshabId: string, dto: UpdateLikeRankDto) {
    await this.ensureMalshabExists(malshabId);

    const userLikes = (
      await this.prisma.orm.public.JobLikes.where({ malshabId }).all()
    ).sort((a, b) => a.rank - b.rank);

    const index = userLikes.findIndex((l) => l.jobId === dto.jobId);
    if (index === -1) throw new NotFoundException('היחידה לא נמצאה ברשימת ההעדפות');

    const targetIndex = dto.direction === 'up' ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= userLikes.length) {
      return await this.getLikedJobs(malshabId);
    }

    const reordered = [...userLikes];
    [reordered[index], reordered[targetIndex]] = [reordered[targetIndex], reordered[index]];

    for (let i = 0; i < reordered.length; i++) {
      await this.prisma.orm.public.JobLikes.whereUnique({ id: reordered[i].id }).updateFirst({
        rank: i + 1,
      });
    }

    return await this.getLikedJobs(malshabId);
  }

  async removeLike(malshabId: string, jobId: string) {
    await this.ensureMalshabExists(malshabId);

    const target = await this.prisma.orm.public.JobLikes.where((l) =>
      and(l.malshabId.eq(malshabId), l.jobId.eq(jobId)),
    ).first();

    if (!target) throw new NotFoundException('הלייק לא נמצא');

    await this.prisma.orm.public.JobLikes.whereUnique({ id: target.id }).deleteFirst();

    const remaining = (
      await this.prisma.orm.public.JobLikes.where({ malshabId }).all()
    ).sort((a, b) => a.rank - b.rank);

    for (let i = 0; i < remaining.length; i++) {
      await this.prisma.orm.public.JobLikes.whereUnique({ id: remaining[i].id }).updateFirst({
        rank: i + 1,
      });
    }

    return { success: true };
  }

  // --- RECRUITER APPLICANTS VIEW ---

  async getJobApplicants(jobId: string, currentRecruiterId: string) {
    await this.ensureJobExists(jobId);
    await this.ensureRecruiterAssignedToJob(jobId, currentRecruiterId);

    const likes = await this.prisma.orm.public.JobLikes.where({ jobId }).all();
    const allMalshabim = await this.prisma.orm.public.Malshabim.all();

    return likes
      .sort((a, b) => a.rank - b.rank)
      .map((like) => {
        const malshab = allMalshabim.find((m) => m.id === like.malshabId);
        if (!malshab) return null;
        const { password, ...safeMalshab } = malshab;
        return {
          malshab: safeMalshab,
          rank: like.rank,
          likedAt: like.likedAt,
        };
      })
      .filter((item): item is NonNullable<typeof item> => item !== null);
  }
}
