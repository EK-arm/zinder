import { Body, Controller, Delete, Get, Param, Patch, Post, Query } from '@nestjs/common';
import { JobsService } from './jobs.service.js';
import { CreateJobDto } from './dto/create.dto.js';
import { AssignJobDto } from './dto/assign.dto.js';
import { SwipeJob } from './dto/swipe.dto.js';
import { UpdateLikeRankDto } from './dto/update.dto.js';

@Controller()
export class JobsController {
  constructor(private readonly jobsService: JobsService) {}

  @Get('jobs')
  getJobs(
    @Query('recruiterId') recruiterId?: string,
    @Query('unseenForMalshabId') unseenForMalshabId?: string,
  ) {
    return this.jobsService.getJobs(recruiterId, unseenForMalshabId);
  }

  @Post('jobs')
  createJob(@Body() dto: CreateJobDto) {
    return this.jobsService.createJob(dto);
  }

  @Post('jobs/:jobId/assignments')
  assignRecruiter(@Param('jobId') jobId: string, @Body() dto: AssignJobDto) {
    return this.jobsService.assignRecruiter(jobId, dto);
  }

  @Post('jobs/:jobId/like')
  likeJob(@Param('jobId') jobId: string, @Body() dto: SwipeJob) {
    return this.jobsService.likeJob(jobId, dto);
  }

  @Post('jobs/:jobId/pass')
  passJob(@Param('jobId') jobId: string, @Body() dto: SwipeJob) {
    return this.jobsService.passJob(jobId, dto);
  }

  @Get('jobs/:jobId/applicants')
  getJobApplicants(@Param('jobId') jobId: string) {
    return this.jobsService.getJobApplicants(jobId);
  }

  @Get('malshabim/:malshabId/likes')
  getLikedJobs(@Param('malshabId') malshabId: string) {
    return this.jobsService.getLikedJobs(malshabId);
  }

  @Patch('malshabim/:malshabId/likes/rank')
  moveLikeRank(@Param('malshabId') malshabId: string, @Body() dto: UpdateLikeRankDto) {
    return this.jobsService.moveLikeRank(malshabId, dto);
  }

  @Delete('malshabim/:malshabId/likes/:jobId')
  removeLike(@Param('malshabId') malshabId: string, @Param('jobId') jobId: string) {
    return this.jobsService.removeLike(malshabId, jobId);
  }
}
