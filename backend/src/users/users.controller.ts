import { Body, Controller, Delete, Get, Param, Patch, Request, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth/jwt-auth.guard';
import { UpdateUserDto } from './dto/update-user.dto';
import { UsersService } from './users.service';

@Controller('users')
@UseGuards(JwtAuthGuard)
export class UsersController {
  constructor(private readonly usersService: UsersService) {}
  @Get() findAll(@Request() req: any) { return this.usersService.findAll(req.user.id); }
  @Patch(':id') update(@Param('id') id: string, @Body() dto: UpdateUserDto, @Request() req: any) { return this.usersService.update(id, dto, req.user.id); }
  @Delete(':id') remove(@Param('id') id: string, @Request() req: any) { return this.usersService.remove(id, req.user.id); }
}
