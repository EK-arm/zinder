import { ArrayMaxSize, IsArray, IsEmail, IsIn, IsInt, IsNotEmpty, IsOptional, IsPhoneNumber, IsString, Matches, Max, Min } from "class-validator";

export class SignupInfo {
    @IsIn(['Malshab'])
    @IsOptional()
    role: string;

    @IsString()
    @Matches(/^[0-9]+$/)
    @IsNotEmpty()
    personalNumber: string;

    @IsString()
    @IsNotEmpty()
    firstName: string;

    @IsString()
    @IsNotEmpty()
    lastName: string;

    @IsEmail()
    @IsNotEmpty()
    email: string;

    @IsPhoneNumber('IL')
    @IsNotEmpty()
    phoneNumber: string;

    @IsString()
    @IsNotEmpty()
    password: string;

    @IsIn(['highschool', 'bachelor', 'masters', 'none', 'other'])
    @IsNotEmpty()
    education: string;

    @IsIn(['computers', 'medicine', 'math', 'physics', 'other'])
    @IsNotEmpty()
    field: string;

    @IsInt()
    @Max(100)
    @Min(0)
    @IsNotEmpty()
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