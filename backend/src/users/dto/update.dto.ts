import { ArrayMaxSize, IsArray, IsEmail, IsIn, IsInt, IsOptional, IsPhoneNumber, IsString, Max, Min } from "class-validator";

export class UpdatedMalshab {
         @IsString()
        @IsOptional()
        firstName: string;
    
        @IsString()
        @IsOptional()
        lastName: string;
    
        @IsEmail()
        @IsOptional()
        email: string;
    
        @IsPhoneNumber('IL')
        @IsOptional()
        phoneNumber: string;

        @IsIn(['highschool', 'bachelor', 'masters', 'none', 'other'])
        @IsOptional()
        education: string;
    
        @IsIn(['computers', 'medicine', 'math', 'physics', 'other'])
        @IsOptional()
        field: string;
    
        @IsInt()
        @Max(100)
        @Min(0)
        @IsOptional()
        grade: number;
    
        @IsString()
        @IsOptional()
        bio?: string;
    
        @IsArray()
        @ArrayMaxSize(3)
        @IsString({ each: true })
        @IsOptional()
        strongSkills?: string[];
    
        @IsArray()
        @ArrayMaxSize(3)
        @IsString({ each: true })
        @IsOptional()
        weakSkills?: string[];
}