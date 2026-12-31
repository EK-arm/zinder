import { Body, Controller, Delete, Get, Param, Patch, Post, Query, UseGuards } from '@nestjs/common';
import { JobsService } from './jobs.service.js';
import { CreateJobDto } from './dto/create.dto.js';
import { AssignJobDto } from './dto/assign.dto.js';
import { SwipeJob } from './dto/swipe.dto.js';
import { UpdateLikeRankDto } from './dto/update.dto.js';
import { Roles } from '../roles/roles.decorator.js';
import { AuthGuard } from '../auth/auth.guard.js';
import { RoleGuard } from '../roles/role.guard.js';

@Controller()
@UseGuards(AuthGuard, RoleGuard)
export class JobsController {
  constructor(private readonly jobsService: JobsService) { }

  @Get('jobs')
  @Roles('Malshab', 'Recruiter')
  getJobs(
    @Query('recruiterId') recruiterId?: string,
    @Query('unseenForMalshabId') unseenForMalshabId?: string,
  ) {
    return this.jobsService.getJobs(recruiterId, unseenForMalshabId);
  }

  @Post('jobs')
  @Roles('Recruiter')
  createJob(@Body() dto: CreateJobDto) {
    return this.jobsService.createJob(dto);
  }

  @Post('jobs/:jobId/assignments')
  @Roles('Recruiter')
  assignRecruiter(@Param('jobId') jobId: string, @Body() dto: AssignJobDto) {
    return this.jobsService.assignRecruiter(jobId, dto);
  }

  @Post('jobs/:jobId/like')
  @Roles('Malshab')
  likeJob(@Param('jobId') jobId: string, @Body() dto: SwipeJob) {
    return this.jobsService.likeJob(jobId, dto);
  }

  @Post('jobs/:jobId/pass')
  @Roles('Malshab')
  passJob(@Param('jobId') jobId: string, @Body() dto: SwipeJob) {
    return this.jobsService.passJob(jobId, dto);
  }

  @Get('jobs/:jobId/applicants')
  @Roles('Recruiter')
  getJobApplicants(@Param('jobId') jobId: string) {
    return this.jobsService.getJobApplicants(jobId);
  }

  @Get('malshabim/:malshabId/likes')
  @Roles('Malshab')
  getLikedJobs(@Param('malshabId') malshabId: string) {
    return this.jobsService.getLikedJobs(malshabId);
  }

  @Patch('malshabim/:malshabId/likes/rank')
  @Roles('Malshab')
  moveLikeRank(@Param('malshabId') malshabId: string, @Body() dto: UpdateLikeRankDto) {
    return this.jobsService.moveLikeRank(malshabId, dto);
  }

  @Delete('malshabim/:malshabId/likes/:jobId')
  @Roles('Malshab')
  removeLike(@Param('malshabId') malshabId: string, @Param('jobId') jobId: string) {
    return this.jobsService.removeLike(malshabId, jobId);
  }
}
