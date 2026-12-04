import { jest } from '@jest/globals';
import { PrismaService } from '../prisma/prisma.service';
import { EnrollmentsService } from './enrollments.service';

describe('EnrollmentsService', () => {
  it('returns lesson video data with each enrolled course', async () => {
    const enrolledCourse = {
      id: 'course-1',
      title: 'Quantitative Aptitude: Percentages',
      lessons: [{
        id: 'lesson-1',
        title: 'Solving percentage problems',
        description: 'Practice percentages.',
        videoUrl: 'https://www.youtube.com/watch?v=d1oNF88SAgg',
        order: 1,
      }],
    };
    const prisma = {
      enrollment: {
        findMany: jest.fn().mockResolvedValue([{
          courseId: 'course-1',
          course: enrolledCourse,
        }]),
      },
      lessonProgress: {
        count: jest.fn().mockResolvedValue(0),
      },
    };
    const service = new EnrollmentsService(
      prisma as unknown as PrismaService,
    );

    const result = await service.myCourses('student-1');

    expect(result[0].course.lessons).toEqual(enrolledCourse.lessons);
    expect(result[0].progress.totalLessons).toBe(1);
    expect(prisma.enrollment.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        include: expect.objectContaining({
          course: expect.objectContaining({
            include: expect.objectContaining({
              lessons: expect.objectContaining({
                select: expect.objectContaining({ videoUrl: true }),
              }),
            }),
          }),
        }),
      }),
    );
  });
});
