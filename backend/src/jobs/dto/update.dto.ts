import { IsIn, IsNotEmpty, IsString } from "class-validator";

export class UpdateLikeRankDto {
  @IsNotEmpty()
  @IsString()
  jobId: string;

  @IsNotEmpty()
  @IsIn(['up', 'down'])
  direction: 'up' | 'down';
}