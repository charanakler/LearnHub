import { jest } from '@jest/globals';
import { ForbiddenException, NotFoundException } from '@nestjs/common';
import { LiveClassesService } from './live-classes.service';

describe('LiveClassesService', () => {
  const prisma = {
    course: {
      findUnique: jest.fn(),
    },
    user: {
      findUnique: jest.fn(),
    },
    enrollment: {
      findUnique: jest.fn(),
    },
    liveClass: {
      create: jest.fn(),
      findMany: jest.fn(),
      findUnique: jest.fn(),
      delete: jest.fn(),
    },
  };

  let service: LiveClassesService;

  beforeEach(() => {
    jest.clearAllMocks();
    service = new LiveClassesService(prisma as any);
  });

  it('creates a live class for the course instructor', async () => {
    prisma.course.findUnique.mockResolvedValue({ id: 'course-1', instructorId: 'user-1' });
    prisma.user.findUnique.mockResolvedValue({ id: 'user-1', isActive: true, role: 'INSTRUCTOR' });
    prisma.liveClass.create.mockResolvedValue({ id: 'live-1', title: 'Office hours' });

    await expect(service.create({
      title: 'Office hours',
      meetingUrl: 'https://meet.example.com/class',
      scheduledAt: '2030-01-01T10:00:00.000Z',
      courseId: 'course-1',
    }, 'user-1')).resolves.toMatchObject({ id: 'live-1' });
  });

  it('rejects a live class from another instructor', async () => {
    prisma.course.findUnique.mockResolvedValue({ id: 'course-1', instructorId: 'owner-1' });
    prisma.user.findUnique.mockResolvedValue({ id: 'user-2', isActive: true, role: 'INSTRUCTOR' });

    await expect(service.create({
      title: 'Office hours',
      meetingUrl: 'https://meet.example.com/class',
      scheduledAt: '2030-01-01T10:00:00.000Z',
      courseId: 'course-1',
    }, 'user-2')).rejects.toBeInstanceOf(ForbiddenException);
  });

  it('returns upcoming classes for an enrolled student', async () => {
    prisma.liveClass.findMany.mockResolvedValue([{ id: 'live-1' }]);

    await expect(service.upcomingForStudent('student-1')).resolves.toEqual([{ id: 'live-1' }]);
  });

  it('rejects viewing live classes for a course without enrollment', async () => {
    prisma.course.findUnique.mockResolvedValue({ id: 'course-1', instructorId: 'owner-1' });
    prisma.user.findUnique.mockResolvedValue({ id: 'student-1', isActive: true, role: 'STUDENT' });
    prisma.enrollment.findUnique.mockResolvedValue(null);

    await expect(service.findByCourse('course-1', 'student-1')).rejects.toBeInstanceOf(ForbiddenException);
  });

  it('rejects removal of a missing live class', async () => {
    prisma.liveClass.findUnique.mockResolvedValue(null);

    await expect(service.remove('missing', 'owner-1')).rejects.toBeInstanceOf(NotFoundException);
  });
});
