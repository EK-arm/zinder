import { IsNotEmpty, IsString, Matches } from 'class-validator'

export class LoginInfo {
    @IsString()
    @Matches(/^[0-9]+$/)
    @IsNotEmpty()
    personalNumber: string;

    @IsString()
    @IsNotEmpty()
    password: string;
}