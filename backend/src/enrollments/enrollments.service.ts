import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class EnrollmentsService {
  constructor(private readonly prisma: PrismaService) {}

  async enroll(courseId: string, studentId: string) {
    const [course, student] = await Promise.all([
      this.prisma.course.findUnique({ where: { id: courseId } }),
      this.prisma.user.findUnique({ where: { id: studentId } }),
    ]);
    if (!course) throw new NotFoundException('Course not found');
    if (!student?.isActive || student.role !== 'STUDENT') throw new ForbiddenException('Only active students can enroll');
    if (course.status !== 'PUBLISHED') throw new ForbiddenException('Course is not available for enrollment');
    if (course.price > 0) throw new ForbiddenException('Paid enrollment must be completed through the dummy payment flow');
    return this.prisma.enrollment.upsert({
      where: { studentId_courseId: { studentId, courseId } },
      create: { studentId, courseId },
      update: {},
      include: { course: true },
    });
  }

  async myCourses(studentId: string) {
    const enrollments = await this.prisma.enrollment.findMany({
      where: { studentId }, orderBy: { enrolledAt: 'desc' },
      include: {
        course: {
          include: {
            category: true,
            instructor: { select: { id: true, firstName: true, lastName: true } },
            lessons: {
              select: { id: true, title: true, description: true, videoUrl: true, order: true },
              orderBy: { order: 'asc' },
            },
          },
        },
      },
    });

    return Promise.all(enrollments.map(async (enrollment) => {
      const completedLessons = await this.prisma.lessonProgress.count({
        where: { studentId, lesson: { courseId: enrollment.courseId } },
      });
      const totalLessons = enrollment.course.lessons.length;
      return {
        ...enrollment,
        progress: {
          completedLessons,
          totalLessons,
          percentage: totalLessons ? Math.round((completedLessons / totalLessons) * 100) : 0,
        },
      };
    }));
  }

  async completeLesson(lessonId: string, studentId: string) {
    const lesson = await this.prisma.lesson.findUnique({ where: { id: lessonId } });
    if (!lesson) throw new NotFoundException('Lesson not found');
    const enrollment = await this.prisma.enrollment.findUnique({ where: { studentId_courseId: { studentId, courseId: lesson.courseId } } });
    if (!enrollment) throw new ForbiddenException('Enroll in the course first');
    return this.prisma.lessonProgress.upsert({
      where: { studentId_lessonId: { studentId, lessonId } },
      create: { studentId, lessonId }, update: { completedAt: new Date() },
    });
  }

  async courseProgress(courseId: string, studentId: string) {
    const enrollment = await this.prisma.enrollment.findUnique({ where: { studentId_courseId: { studentId, courseId } } });
    if (!enrollment) throw new ForbiddenException('Enroll in the course first');
    const [totalLessons, completedLessons] = await Promise.all([
      this.prisma.lesson.count({ where: { courseId } }),
      this.prisma.lessonProgress.count({ where: { studentId, lesson: { courseId } } }),
    ]);
    return { courseId, totalLessons, completedLessons, percentage: totalLessons ? Math.round((completedLessons / totalLessons) * 100) : 0 };
  }
}
