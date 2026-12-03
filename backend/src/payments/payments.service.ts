import { ConflictException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { randomUUID } from 'crypto';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class PaymentsService {
  constructor(private readonly prisma: PrismaService) {}

  async createDummyPayment(courseId: string, studentId: string) {
    const [course, student, enrollment] = await Promise.all([
      this.prisma.course.findUnique({ where: { id: courseId } }),
      this.prisma.user.findUnique({ where: { id: studentId } }),
      this.prisma.enrollment.findUnique({ where: { studentId_courseId: { studentId, courseId } } }),
    ]);
    if (!course) throw new NotFoundException('Course not found');
    if (!student?.isActive || student.role !== 'STUDENT') throw new ForbiddenException('Only active students can purchase courses');
    if (course.status !== 'PUBLISHED') throw new ForbiddenException('Course is not available');
    if (enrollment) throw new ConflictException('You are already enrolled in this course');

    return this.prisma.payment.create({
      data: { courseId, studentId, amount: course.price },
      select: { id: true, courseId: true, amount: true, status: true, createdAt: true },
    });
  }

  async confirmDummyPayment(paymentId: string, studentId: string) {
    const payment = await this.prisma.payment.findUnique({ where: { id: paymentId } });
    if (!payment) throw new NotFoundException('Payment not found');
    if (payment.studentId !== studentId) throw new ForbiddenException('You cannot confirm this payment');
    if (payment.status === 'SUCCESS') return payment;
    if (payment.status === 'FAILED') throw new ConflictException('Payment has already failed');

    const transactionId = `DUMMY-${randomUUID()}`;
    return this.prisma.$transaction(async (tx) => {
      const updated = await tx.payment.update({ where: { id: paymentId }, data: { status: 'SUCCESS', transactionId } });
      await tx.enrollment.upsert({ where: { studentId_courseId: { studentId, courseId: payment.courseId } }, create: { studentId, courseId: payment.courseId }, update: {} });
      await tx.notification.create({ data: { userId: studentId, title: 'Enrollment confirmed', message: 'Your course purchase was completed successfully.' } });
      return updated;
    });
  }

  async list(studentId: string) {
    return this.prisma.payment.findMany({ where: { studentId }, orderBy: { createdAt: 'desc' }, include: { course: { select: { id: true, title: true, price: true } } } });
  }
}
