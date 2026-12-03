import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateLessonDto } from './dto/create-lesson.dto';
import { UpdateLessonDto } from './dto/update-lesson.dto';

@Injectable()
export class LessonsService {
  constructor(private readonly prisma: PrismaService) {}

  private async assertCourseEditor(courseId: string, userId: string) {
    const [course, user] = await Promise.all([
      this.prisma.course.findUnique({ where: { id: courseId } }),
      this.prisma.user.findUnique({ where: { id: userId } }),
    ]);
    if (!course) throw new NotFoundException('Course not found');
    if (!user?.isActive || (user.role !== 'ADMIN' && course.instructorId !== userId)) {
      throw new ForbiddenException('You cannot manage lessons for this course');
    }
    return course;
  }

  async create(dto: CreateLessonDto, userId: string) {
    await this.assertCourseEditor(dto.courseId, userId);
    return this.prisma.lesson.create({ data: dto });
  }

  async findByCourse(courseId: string) {
    const course = await this.prisma.course.findUnique({ where: { id: courseId } });
    if (!course) throw new NotFoundException('Course not found');
    return this.prisma.lesson.findMany({ where: { courseId }, orderBy: { order: 'asc' } });
  }

  async findOne(id: string) {
    const lesson = await this.prisma.lesson.findUnique({ where: { id } });
    if (!lesson) throw new NotFoundException('Lesson not found');
    return lesson;
  }

  async update(id: string, dto: UpdateLessonDto, userId: string) {
    const lesson = await this.findOne(id);
    await this.assertCourseEditor(lesson.courseId, userId);
    return this.prisma.lesson.update({ where: { id }, data: dto });
  }

  async remove(id: string, userId: string) {
    const lesson = await this.findOne(id);
    await this.assertCourseEditor(lesson.courseId, userId);
    await this.prisma.lesson.delete({ where: { id } });
    return { message: 'Lesson deleted successfully' };
  }
}
