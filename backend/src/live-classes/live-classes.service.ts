import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateLiveClassDto } from './dto/create-live-class.dto';

@Injectable()
export class LiveClassesService {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateLiveClassDto, instructorId: string) {
    const course = await this.prisma.course.findUnique({ where: { id: dto.courseId } });
    if (!course) throw new NotFoundException('Course not found');
    const user = await this.prisma.user.findUnique({ where: { id: instructorId } });
    if (!user?.isActive || (user.role !== 'ADMIN' && course.instructorId !== instructorId)) {
      throw new ForbiddenException('Only the course instructor or an admin can schedule a class');
    }
    return this.prisma.liveClass.create({
      data: {
        title: dto.title,
        description: dto.description,
        meetingUrl: dto.meetingUrl,
        scheduledAt: new Date(dto.scheduledAt),
        duration: dto.duration,
        courseId: dto.courseId,
        instructorId: course.instructorId,
      },
      include: { course: { select: { id: true, title: true } } },
    });
  }

  async findByCourse(courseId: string, userId: string) {
    const course = await this.prisma.course.findUnique({ where: { id: courseId } });
    if (!course) throw new NotFoundException('Course not found');
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    const enrolled = await this.prisma.enrollment.findUnique({ where: { studentId_courseId: { studentId: userId, courseId } } });
    const canView = user?.role === 'ADMIN' || course.instructorId === userId || Boolean(enrolled);
    if (!canView) throw new ForbiddenException('Enroll in this course to view its live classes');
    return this.prisma.liveClass.findMany({ where: { courseId }, orderBy: { scheduledAt: 'asc' }, include: { course: { select: { id: true, title: true } } } });
  }

  async upcomingForStudent(studentId: string) {
    return this.prisma.liveClass.findMany({
      where: { scheduledAt: { gte: new Date() }, course: { enrollments: { some: { studentId } } } },
      orderBy: { scheduledAt: 'asc' },
      include: { course: { select: { id: true, title: true } }, instructor: { select: { firstName: true, lastName: true } } },
    });
  }

  async remove(id: string, userId: string) {
    const liveClass = await this.prisma.liveClass.findUnique({ where: { id } });
    if (!liveClass) throw new NotFoundException('Live class not found');
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (user?.role !== 'ADMIN' && liveClass.instructorId !== userId) throw new ForbiddenException('You cannot delete this live class');
    return this.prisma.liveClass.delete({ where: { id } });
  }
}
