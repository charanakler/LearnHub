import { Body, Controller, Delete, Get, Param, Patch, Post, Request, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth/jwt-auth.guard';
import { CreateLessonDto } from './dto/create-lesson.dto';
import { UpdateLessonDto } from './dto/update-lesson.dto';
import { LessonsService } from './lessons.service';

@Controller('lessons')
export class LessonsController {
  constructor(private readonly lessonsService: LessonsService) {}

  @Post()
  @UseGuards(JwtAuthGuard)
  create(@Body() dto: CreateLessonDto, @Request() req: any) { return this.lessonsService.create(dto, req.user.id); }

  @Get('course/:courseId')
  findByCourse(@Param('courseId') courseId: string) { return this.lessonsService.findByCourse(courseId); }

  @Get(':id')
  findOne(@Param('id') id: string) { return this.lessonsService.findOne(id); }

  @Patch(':id')
  @UseGuards(JwtAuthGuard)
  update(@Param('id') id: string, @Body() dto: UpdateLessonDto, @Request() req: any) { return this.lessonsService.update(id, dto, req.user.id); }

  @Delete(':id')
  @UseGuards(JwtAuthGuard)
  remove(@Param('id') id: string, @Request() req: any) { return this.lessonsService.remove(id, req.user.id); }
}
