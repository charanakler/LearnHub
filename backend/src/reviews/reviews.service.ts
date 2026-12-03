import { ConflictException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateReviewDto } from './dto/create-review.dto';

@Injectable()
export class ReviewsService {
  constructor(private readonly prisma: PrismaService) {}

  async list(courseId: string) {
    return this.prisma.review.findMany({ where: { courseId }, orderBy: { createdAt: 'desc' }, include: { student: { select: { id: true, firstName: true, lastName: true } } } });
  }

  async create(courseId: string, dto: CreateReviewDto, studentId: string) {
    const [course, enrollment, existing] = await Promise.all([
      this.prisma.course.findUnique({ where: { id: courseId } }),
      this.prisma.enrollment.findUnique({ where: { studentId_courseId: { studentId, courseId } } }),
      this.prisma.review.findUnique({ where: { studentId_courseId: { studentId, courseId } } }),
    ]);
    if (!course) throw new NotFoundException('Course not found');
    if (!enrollment) throw new ForbiddenException('Only enrolled students can review a course');
    if (existing) throw new ConflictException('You have already reviewed this course');
    return this.prisma.review.create({ data: { ...dto, courseId, studentId } });
  }

  async update(id: string, dto: CreateReviewDto, studentId: string) {
    const review = await this.prisma.review.findUnique({ where: { id } });
    if (!review) throw new NotFoundException('Review not found');
    if (review.studentId !== studentId) throw new ForbiddenException('You cannot update this review');
    return this.prisma.review.update({ where: { id }, data: dto });
  }

  async remove(id: string, studentId: string) {
    const review = await this.prisma.review.findUnique({ where: { id } });
    if (!review) throw new NotFoundException('Review not found');
    const user = await this.prisma.user.findUnique({ where: { id: studentId } });
    if (review.studentId !== studentId && user?.role !== 'ADMIN') throw new ForbiddenException('You cannot delete this review');
    await this.prisma.review.delete({ where: { id } });
    return { message: 'Review deleted successfully' };
  }
}
