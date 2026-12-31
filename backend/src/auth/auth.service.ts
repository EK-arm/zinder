import { ConflictException, Injectable, UnauthorizedException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { LoginInfo } from './dto/login.dto.js';
import { SignupInfo } from './dto/signup.dto.js';
import { or } from '@prisma/orm-family-sql/orm-client';
import * as bcrypt from 'bcrypt';
import { JwtService } from '@nestjs/jwt';

@Injectable()
export class AuthService {
    constructor(private readonly prisma: PrismaService, private readonly jwtService: JwtService) { }

    async login(dto: LoginInfo) {
        const malshab = await this.prisma.orm.public.Malshabim.whereUnique({
            personalNumber: dto.personalNumber,
        }).first();

        if (malshab) {
            const isMatch = await bcrypt.compare(dto.password, malshab.password);
            if (!isMatch) {
                throw new UnauthorizedException('מספר אישי או סיסמה לא נכונים');
            }
            const { password, ...safeMalshab } = malshab;
            const payload = { id: malshab.id, pn: malshab.personalNumber, role: malshab.role }
            const token = await this.jwtService.signAsync(payload);
            return { accessToken: token, user: safeMalshab };
        }

        const recruiter = await this.prisma.orm.public.Recruiters.whereUnique({
            personalNumber: dto.personalNumber,
        }).first();

        if (!recruiter) {
            throw new UnauthorizedException('מספר אישי או סיסמה לא נכונים');
        }

        const isMatch = await bcrypt.compare(dto.password, recruiter.password);
        if (!isMatch) {
            throw new UnauthorizedException('מספר אישי או סיסמה לא נכונים');
        }

        const { password, ...safeRecruiter } = recruiter;
        const payload = { id: recruiter.id, pn: recruiter.personalNumber, role: recruiter.role }
        const token = await this.jwtService.signAsync(payload);
        return { accessToken: token, user: safeRecruiter };
    }

    async signup(dto: SignupInfo) {
        const existingMalshab = await this.prisma.orm.public.Malshabim.where((m) =>
            or(m.personalNumber.eq(dto.personalNumber), m.email.eq(dto.email)),
        ).first();

        const existingRecruiter = await this.prisma.orm.public.Recruiters.whereUnique({
            personalNumber: dto.personalNumber,
        }).first();

        if (existingMalshab || existingRecruiter) {
            throw new ConflictException('מספר אישי או אימייל כבר קיימים במערכת');
        }

        const hashedPassword = await bcrypt.hash(dto.password, 10);
        const createdMalshab = await this.prisma.orm.public.Malshabim.create({
            ...dto,
            password: hashedPassword,
        });

        const { password, ...safeNewMalshab } = createdMalshab;
        const payload = { id: createdMalshab.id, pn: createdMalshab.personalNumber, role: createdMalshab.role }
        const token = await this.jwtService.signAsync(payload);
        return { accessToken: token, user: safeNewMalshab };
    }
}
