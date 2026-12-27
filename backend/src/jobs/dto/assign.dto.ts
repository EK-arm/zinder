import { IsIn, IsNotEmpty, IsString } from 'class-validator';

export class AssignJobDto {
  @IsNotEmpty()
  @IsString()
  recruiterId: string;
}

