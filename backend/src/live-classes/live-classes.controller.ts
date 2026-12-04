import { Body, Controller, Delete, Get, Param, Post, Request, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth/jwt-auth.guard';
import { CreateLiveClassDto } from './dto/create-live-class.dto';
import { LiveClassesService } from './live-classes.service';

@Controller('live-classes')
@UseGuards(JwtAuthGuard)
export class LiveClassesController {
  constructor(private readonly liveClassesService: LiveClassesService) {}

  @Post()
  create(@Body() dto: CreateLiveClassDto, @Request() req: any) {
    return this.liveClassesService.create(dto, req.user.id);
  }

  @Get('me/upcoming')
  upcomingForStudent(@Request() req: any) {
    return this.liveClassesService.upcomingForStudent(req.user.id);
  }

  @Get('course/:courseId')
  findByCourse(@Param('courseId') courseId: string, @Request() req: any) {
    return this.liveClassesService.findByCourse(courseId, req.user.id);
  }

  @Delete(':id')
  remove(@Param('id') id: string, @Request() req: any) {
    return this.liveClassesService.remove(id, req.user.id);
  }
}
