import { Controller, Get, Param, Post, Request, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth/jwt-auth.guard';
import { EnrollmentsService } from './enrollments.service';

@Controller()
@UseGuards(JwtAuthGuard)
export class EnrollmentsController {
  constructor(private readonly enrollmentsService: EnrollmentsService) {}

  @Post('courses/:courseId/enroll')
  enroll(@Param('courseId') courseId: string, @Request() req: any) { return this.enrollmentsService.enroll(courseId, req.user.id); }

  @Get('me/courses')
  myCourses(@Request() req: any) { return this.enrollmentsService.myCourses(req.user.id); }

  @Post('lessons/:lessonId/complete')
  completeLesson(@Param('lessonId') lessonId: string, @Request() req: any) { return this.enrollmentsService.completeLesson(lessonId, req.user.id); }

  @Get('courses/:courseId/progress')
  courseProgress(@Param('courseId') courseId: string, @Request() req: any) { return this.enrollmentsService.courseProgress(courseId, req.user.id); }
}
