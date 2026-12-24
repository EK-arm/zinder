import { ConflictException, Injectable, UnauthorizedException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { LoginInfo } from './dto/login.dto.js';
import { SignupInfo } from './dto/signup.dto.js';
import { or } from '@prisma/orm-family-sql/orm-client';

@Injectable()
export class AuthService {
    constructor(private readonly prisma: PrismaService) {

    }

    async login(dto: LoginInfo) {
        const malshab = await this.prisma.orm.public.Malshabim.whereUnique({ personalNumber: dto.personalNumber }).first();
        if (!malshab || malshab.password !== dto.password) {
            const recruiter = await this.prisma.orm.public.Recruiters.whereUnique({ personalNumber: dto.personalNumber }).first();
            if (!recruiter || recruiter.password !== dto.password) throw new UnauthorizedException('מספר אישי או סיסמה לא נכונים');
            const { password, ...safeRecruiter } = recruiter;
            return safeRecruiter;
        }
        const { password, ...safeMalshab } = malshab;
        return safeMalshab;
    }

    async signup(dto: SignupInfo) {
        const existingMalshab = await this.prisma.orm.public.Malshabim.where((m) => or(m.personalNumber.eq(dto.personalNumber), m.email.eq(dto.email))).first();
        const existingRecruiter = await this.prisma.orm.public.Recruiters.where({ personalNumber: dto.personalNumber }).first();

        if (existingMalshab || existingRecruiter) throw new ConflictException('מספר אישי או אימייל כבר קיימים במערכת');

        const { password, ...safeNewMalshab } = await this.prisma.orm.public.Malshabim.create(dto);
        return safeNewMalshab;
    }
}
