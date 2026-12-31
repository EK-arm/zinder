import { ConflictException, Injectable, InternalServerErrorException, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { UpdatedMalshab } from './dto/update.dto.js';

@Injectable()
export class UsersService {
    constructor(private readonly prisma: PrismaService) { }

    async getMalshabById(id: string) {
        const result = await this.prisma.orm.public.Malshabim.whereUnique({ id: id }).first();
        if (!result) throw new NotFoundException('לא קיים מלשב כזה');
        const { password, ...data } = result;
        return data;
    }

    async updateMalshab(id: string, dto: UpdatedMalshab) {
        const malshab = await this.getMalshabById(id);
        if (dto.email && dto.email !== malshab.email){
            const conflict = await this.prisma.orm.public.Malshabim.whereUnique({ email: dto?.email }).first();
            if (conflict) throw new ConflictException('קיים משתמש עם המייל הזה');
        }
        const updatedMalshab = await this.prisma.orm.public.Malshabim.whereUnique({ id: id }).updateFirst(dto);
        if (!updatedMalshab) throw new InternalServerErrorException();
        const { password, ...result } = updatedMalshab;
        return result;
    }

    async getRecruiters() {
        const result = await this.prisma.orm.public.Recruiters.select("id",
            "role",
            "personalNumber",
            "firstName",
            "lastName",
            "email",).all();
        return result;
    }

    async getRecruiterById(id: string) {
        const result = await this.prisma.orm.public.Recruiters.whereUnique({ id: id }).first();
        if (!result) throw new NotFoundException('לא קיים ממיין כזה');
        const { password, ...data } = result;
        return data;
    }
}
