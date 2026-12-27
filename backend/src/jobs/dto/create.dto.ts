import { ArrayMinSize, IsArray, IsNotEmpty, IsOptional, IsString, IsUrl } from 'class-validator';

export class CreateJobDto {
  @IsNotEmpty()
  @IsString()
  title: string;

  @IsNotEmpty()
  @IsUrl()
  imageUrl: string;

  @IsNotEmpty()
  @IsString()
  createdByRecruiterId: string;

  @IsArray()
  @ArrayMinSize(1)
  @IsString({ each: true })
  assignedRecruiterIds: string[];

  @IsOptional()
  @IsString()
  location?: string;

  @IsOptional()
  @IsString()
  expectations?: string;

  @IsOptional()
  @IsString()
  requirements?: string;

  @IsOptional()
  @IsString()
  additionalInfo?: string;
}
