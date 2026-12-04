
import {
  Controller,
  Post,
  Body,
  UseGuards,
  Request,
  Get,
  Patch,
  Param,
  Delete,
  Post as HttpPost,
  Query,
} from '@nestjs/common';

import { CoursesService } from './courses.service';
import { CreateCourseDto } from './dto/course.dto';
import { UpdateCourseDto } from './dto/update-course.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth/jwt-auth.guard';
import { CourseStatus } from '../generated/prisma/enums';
import { CreateCourseWithLessonDto } from './dto/create-course-with-lesson.dto';

@Controller('courses')
export class CoursesController {
  constructor(private coursesService: CoursesService) {}

  // CREATE COURSE
  @Post()
  @UseGuards(JwtAuthGuard)
  createCourse(
    @Body() createCourseDto: CreateCourseDto,
    @Request() req: any,
  ) {
    return this.coursesService.createCourse(
      createCourseDto,
      req.user.id,
    );
  }

  @Post('with-first-lesson')
  @UseGuards(JwtAuthGuard)
  createCourseWithFirstLesson(@Body() dto: CreateCourseWithLessonDto, @Request() req: any) {
    return this.coursesService.createCourseWithFirstLesson(dto, req.user.id);
  }

  @Get('mine')
  @UseGuards(JwtAuthGuard)
  getInstructorCourses(@Request() req: any) {
    return this.coursesService.getInstructorCourses(req.user.id);
  }

  // GET ALL COURSES
  @Get()
  getAllCourses(@Query() query: { search?: string; categoryId?: string; instructorId?: string; minPrice?: string; maxPrice?: string }) {
    return this.coursesService.getAllCourses({
      search: query.search,
      categoryId: query.categoryId,
      instructorId: query.instructorId,
      minPrice: query.minPrice === undefined ? undefined : Number(query.minPrice),
      maxPrice: query.maxPrice === undefined ? undefined : Number(query.maxPrice),
    });
  }

  // UPDATE COURSE
  @Patch(':id')
  @UseGuards(JwtAuthGuard)
  updateCourse(
    @Param('id') id: string,
    @Body() updateCourseDto: UpdateCourseDto,
    @Request() req: any,
  ) {
    return this.coursesService.updateCourse(
      id,
      updateCourseDto,
      req.user.id,
    );
  }
  // DELETE COURSE
@Delete(':id')
@UseGuards(JwtAuthGuard)
deleteCourse(
  @Param('id') id: string,
  @Request() req: any,
) {
  return this.coursesService.deleteCourse(
    id,
    req.user.id,
  );
}

  @HttpPost(':id/publish')
  @UseGuards(JwtAuthGuard)
  publishCourse(@Param('id') id: string, @Request() req: any) {
    return this.coursesService.changeStatus(id, CourseStatus.PUBLISHED, req.user.id);
  }

  @HttpPost(':id/archive')
  @UseGuards(JwtAuthGuard)
  archiveCourse(@Param('id') id: string, @Request() req: any) {
    return this.coursesService.changeStatus(id, CourseStatus.ARCHIVED, req.user.id);
  }

  @HttpPost(':id/draft')
  @UseGuards(JwtAuthGuard)
  draftCourse(@Param('id') id: string, @Request() req: any) {
    return this.coursesService.changeStatus(id, CourseStatus.DRAFT, req.user.id);
  }
}
