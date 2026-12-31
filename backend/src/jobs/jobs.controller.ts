import { Body, Controller, Delete, ForbiddenException, Get, Param, Patch, Post, Query, UseGuards } from '@nestjs/common';
import { JobsService } from './jobs.service.js';
import { CreateJobDto } from './dto/create.dto.js';
import { AssignJobDto } from './dto/assign.dto.js';
import { SwipeJob } from './dto/swipe.dto.js';
import { UpdateLikeRankDto } from './dto/update.dto.js';
import { Roles } from '../roles/roles.decorator.js';
import { AuthGuard } from '../auth/auth.guard.js';
import { RoleGuard } from '../roles/role.guard.js';
import { CurrentUser } from '../users/users.decorator.js';

@Controller()
@UseGuards(AuthGuard, RoleGuard)
export class JobsController {
  constructor(private readonly jobsService: JobsService) { }

  @Get('jobs')
  @Roles('Malshab', 'Recruiter')
  getJobs(
    @CurrentUser('id') currentUserId: string,
    @Query('recruiterId') recruiterId?: string,
    @Query('unseenForMalshabId') unseenForMalshabId?: string,
  ) {
    if (recruiterId && recruiterId !== currentUserId) throw new ForbiddenException();
    if (unseenForMalshabId && unseenForMalshabId !== currentUserId) throw new ForbiddenException();
    return this.jobsService.getJobs(recruiterId, unseenForMalshabId);
  }

  @Post('jobs')
  @Roles('Recruiter')
  createJob(@Body() dto: CreateJobDto, @CurrentUser('id') currentUserId: string) {
    if (dto.createdByRecruiterId !== currentUserId) throw new ForbiddenException();
    return this.jobsService.createJob(dto);
  }

  @Post('jobs/:jobId/assignments')
  @Roles('Recruiter')
  assignRecruiter(@Param('jobId') jobId: string, @Body() dto: AssignJobDto, @CurrentUser('id') currentUserId: string) {
    return this.jobsService.assignRecruiter(jobId, dto, currentUserId);
  }

  @Post('jobs/:jobId/like')
  @Roles('Malshab')
  likeJob(@Param('jobId') jobId: string, @Body() dto: SwipeJob, @CurrentUser('id') currentUserId: string) {
    if (dto.malshabId !== currentUserId) throw new ForbiddenException();
    return this.jobsService.likeJob(jobId, dto);
  }

  @Post('jobs/:jobId/pass')
  @Roles('Malshab')
  passJob(@Param('jobId') jobId: string, @Body() dto: SwipeJob, @CurrentUser('id') currentUserId: string) {
    if (dto.malshabId !== currentUserId) throw new ForbiddenException();
    return this.jobsService.passJob(jobId, dto);
  }

  @Get('jobs/:jobId/applicants')
  @Roles('Recruiter')
  getJobApplicants(@Param('jobId') jobId: string, @CurrentUser('id') currentUserId: string) {
    return this.jobsService.getJobApplicants(jobId, currentUserId);
  }

  @Get('malshabim/:malshabId/likes')
  @Roles('Malshab')
  getLikedJobs(@Param('malshabId') malshabId: string, @CurrentUser('id') currentUserId: string) {
    if (malshabId !== currentUserId) throw new ForbiddenException();
    return this.jobsService.getLikedJobs(malshabId);
  }

  @Patch('malshabim/:malshabId/likes/rank')
  @Roles('Malshab')
  moveLikeRank(
    @Param('malshabId') malshabId: string, 
    @Body() dto: UpdateLikeRankDto, 
    @CurrentUser('id') currentUserId: string) {
    if (malshabId !== currentUserId) throw new ForbiddenException();
    return this.jobsService.moveLikeRank(malshabId, dto);
  }

  @Delete('malshabim/:malshabId/likes/:jobId')
  @Roles('Malshab')
  removeLike(
    @Param('malshabId') malshabId: string, 
    @Param('jobId') jobId: string, 
    @CurrentUser('id') currentUserId: string) {
    if (malshabId !== currentUserId) throw new ForbiddenException();
    return this.jobsService.removeLike(malshabId, jobId);
  }
}
