import { Body, Controller, HttpCode, HttpStatus, Post } from '@nestjs/common';
import { LoginInfo } from './dto/login.dto.js';
import { AuthService } from './auth.service.js';
import { SignupInfo } from './dto/signup.dto.js';

@Controller('auth')
export class AuthController {
    constructor(private readonly authService: AuthService){}

    @Post('login')
    @HttpCode(HttpStatus.OK)
    login(@Body() dto: LoginInfo){
        return this.authService.login(dto);
    }

    @Post('signup')
    signup(@Body() dto: SignupInfo){
        return this.authService.signup(dto);
    }
}
