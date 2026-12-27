import { Body, Controller, Get, Param, Patch } from '@nestjs/common';
import { UsersService } from './users.service.js';
import { UpdatedMalshab } from './dto/update.dto.js';

@Controller('users')
export class UsersController {
    constructor(private readonly userService: UsersService){}

    @Get('malshabim/:id')
    getMalshab(@Param('id') id: string){
        return this.userService.getMalshabById(id);
    }

    @Patch('malshabim/:id')
    updateMalshab(@Param('id') id: string, @Body() dto: UpdatedMalshab){
        return this.userService.updateMalshab(id, dto);
    }

    @Get('recruiters')
    getRecruiters(){
        return this.userService.getRecruiters();
    }

    @Get('recruiters/:id')
    getRecruiter(@Param('id') id: string){
        return this.userService.getRecruiterById(id);
    }

}
