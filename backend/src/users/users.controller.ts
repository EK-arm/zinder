import { Body, Controller, ForbiddenException, Get, Param, Patch, UseGuards } from '@nestjs/common';
import { UsersService } from './users.service.js';
import { UpdatedMalshab } from './dto/update.dto.js';
import { Roles } from '../roles/roles.decorator.js';
import { AuthGuard } from '../auth/auth.guard.js';
import { RoleGuard } from '../roles/role.guard.js';
import { CurrentUser } from './users.decorator.js';

@Controller('users')
@UseGuards(AuthGuard, RoleGuard)
export class UsersController {
    constructor(private readonly userService: UsersService) { }

    @Get('malshabim/:id')
    @Roles('Malshab')
    getMalshab(@Param('id') id: string, @CurrentUser('id') currentUserId: string) {
        if (id !== currentUserId) throw new ForbiddenException();
        return this.userService.getMalshabById(id);
    }

    @Patch('malshabim/:id')
    @Roles('Malshab')
    updateMalshab(
        @Param('id') id: string,
        @Body() dto: UpdatedMalshab,
        @CurrentUser('id') currentUserId: string,
    ) {
        if (id !== currentUserId) throw new ForbiddenException();
        return this.userService.updateMalshab(id, dto);
    }


    @Get('recruiters')
    @Roles('Recruiter')
    getRecruiters() {
        return this.userService.getRecruiters();
    }

    @Get('recruiters/:id')
    @Roles('Recruiter')
    getRecruiter(
        @Param('id') id: string,
        @CurrentUser('id') currentUserId: string) {
        if (id !== currentUserId) throw new ForbiddenException();
        return this.userService.getRecruiterById(id);
    }

}
