import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class InstructorsService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll() {
    const instructors = await this.prisma.user.findMany({
      where: { role: 'INSTRUCTOR', isActive: true },
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        firstName: true,
        lastName: true,
        courses: {
          where: { status: 'PUBLISHED' },
          orderBy: { createdAt: 'desc' },
          select: {
            id: true,
            title: true,
            _count: { select: { enrollments: true } },
          },
        },
      },
    });

    return {
      instructors: instructors.map((instructor) => ({
        ...instructor,
        totalCourses: instructor.courses.length,
        totalStudents: instructor.courses.reduce(
          (total, course) => total + course._count.enrollments,
          0,
        ),
      })),
    };
  }
}
