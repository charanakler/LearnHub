
import {
  Injectable,
  ForbiddenException,
  NotFoundException,
  Inject,
} from '@nestjs/common';

import { CACHE_MANAGER } from '@nestjs/cache-manager';
import type { Cache } from 'cache-manager';

import { PrismaService } from '../prisma/prisma.service';
import { CreateCourseDto } from './dto/course.dto';
import { UpdateCourseDto } from './dto/update-course.dto';
import { CourseStatus } from '../generated/prisma/enums';
import { CreateCourseWithLessonDto } from './dto/create-course-with-lesson.dto';

@Injectable()
export class CoursesService {
  constructor(
    private prisma: PrismaService,
    @Inject(CACHE_MANAGER) private cacheManager: Cache,
  ) {}

  // CLEAR COURSE CACHE
  private async clearCourseCache() {
    await this.cacheManager.clear();
  }

  // CREATE COURSE
  async createCourse(
    createCourseDto: CreateCourseDto,
    instructorId: string,
  ) {
    const instructor = await this.prisma.user.findUnique({
      where: { id: instructorId },
    });

    if (!instructor || !instructor.isActive) {
      throw new ForbiddenException('User not authorized');
    }

    if (
      instructor.role !== 'INSTRUCTOR' &&
      instructor.role !== 'ADMIN'
    ) {
      throw new ForbiddenException(
        'Only instructors and admins can create courses',
      );
    }

    const category = await this.prisma.category.findUnique({
      where: { id: createCourseDto.categoryId },
    });

    if (!category) {
      throw new NotFoundException('Course category not found');
    }

    const course = await this.prisma.course.create({
      data: {
        title: createCourseDto.title,
        description: createCourseDto.description,
        thumbnail: createCourseDto.thumbnail,
        price: createCourseDto.price,
        categoryId: createCourseDto.categoryId,
        instructorId,
      },
    });

    await this.clearCourseCache();

    return {
      message: 'Course created successfully',
      course,
    };
  }

  // CREATE COURSE WITH FIRST LESSON
  async createCourseWithFirstLesson(
    dto: CreateCourseWithLessonDto,
    instructorId: string,
  ) {
    const instructor = await this.prisma.user.findUnique({
      where: { id: instructorId },
    });

    if (
      !instructor?.isActive ||
      (instructor.role !== 'INSTRUCTOR' &&
        instructor.role !== 'ADMIN')
    ) {
      throw new ForbiddenException(
        'Only active instructors and admins can create courses',
      );
    }

    const category = await this.prisma.category.findUnique({
      where: { id: dto.categoryId },
    });

    if (!category) {
      throw new NotFoundException('Course category not found');
    }

    const result = await this.prisma.$transaction(async (tx) => {
      const course = await tx.course.create({
        data: {
          title: dto.title,
          description: dto.description,
          thumbnail: dto.thumbnail,
          price: dto.price,
          categoryId: dto.categoryId,
          instructorId,
        },
      });

      const lesson = await tx.lesson.create({
        data: {
          courseId: course.id,
          title: dto.lessonTitle,
          description: dto.lessonDescription,
          content: dto.lessonContent,
          videoUrl: dto.videoUrl,
          order: dto.lessonOrder,
        },
      });

      return {
        message: 'Course created with first lesson',
        course,
        lesson,
      };
    });

    await this.clearCourseCache();

    return result;
  }

  // GET ALL COURSES WITH REDIS CACHE
  async getAllCourses(
    filters: {
      search?: string;
      categoryId?: string;
      instructorId?: string;
      minPrice?: number;
      maxPrice?: number;
    } = {},
  ) {
    const cacheKey = `courses:${JSON.stringify(filters)}`;

    // CHECK REDIS CACHE
    const cachedCourses = await this.cacheManager.get<any>(cacheKey);

    if (cachedCourses) {
      console.log('Courses fetched from Redis cache');
      return cachedCourses;
    }

    console.log('Courses fetched from PostgreSQL');

    // FETCH FROM POSTGRESQL
    const courses = await this.prisma.course.findMany({
      where: {
        status: 'PUBLISHED',
        ...(filters.categoryId
          ? { categoryId: filters.categoryId }
          : {}),
        ...(filters.instructorId
          ? { instructorId: filters.instructorId }
          : {}),
        ...(filters.search
          ? {
              OR: [
                {
                  title: {
                    contains: filters.search,
                    mode: 'insensitive',
                  },
                },
                {
                  description: {
                    contains: filters.search,
                    mode: 'insensitive',
                  },
                },
              ],
            }
          : {}),
        ...(filters.minPrice !== undefined ||
        filters.maxPrice !== undefined
          ? {
              price: {
                ...(filters.minPrice !== undefined
                  ? { gte: filters.minPrice }
                  : {}),
                ...(filters.maxPrice !== undefined
                  ? { lte: filters.maxPrice }
                  : {}),
              },
            }
          : {}),
      },
      orderBy: {
        createdAt: 'desc',
      },
      include: {
        instructor: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
          },
        },
        category: true,
      },
    });

    const response = {
      message: 'Courses fetched successfully',
      totalCourses: courses.length,
      courses,
    };

    // SAVE RESULT IN REDIS FOR 60 SECONDS
    await this.cacheManager.set(cacheKey, response, 60000);

    return response;
  }

  async getInstructorCourses(userId: string) {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user?.isActive || (user.role !== 'INSTRUCTOR' && user.role !== 'ADMIN')) {
      throw new ForbiddenException('Only instructors and admins can view teaching courses');
    }

    return this.prisma.course.findMany({
      where: user.role === 'ADMIN' ? undefined : { instructorId: userId },
      orderBy: { createdAt: 'desc' },
      include: {
        category: true,
        lessons: { orderBy: { order: 'asc' } },
        _count: { select: { enrollments: true } },
      },
    });
  }

  // UPDATE COURSE
  async updateCourse(
    id: string,
    updateCourseDto: UpdateCourseDto,
    userId: string,
  ) {
    const course = await this.prisma.course.findUnique({
      where: { id },
    });

    if (!course) {
      throw new NotFoundException('Course not found');
    }

    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user || !user.isActive) {
      throw new ForbiddenException('User not authorized');
    }

    if (
      user.role !== 'ADMIN' &&
      course.instructorId !== userId
    ) {
      throw new ForbiddenException(
        'You cannot update this course',
      );
    }

    if (updateCourseDto.categoryId) {
      const category = await this.prisma.category.findUnique({
        where: { id: updateCourseDto.categoryId },
      });

      if (!category) {
        throw new NotFoundException('Category not found');
      }
    }

    const updatedCourse = await this.prisma.course.update({
      where: { id },
      data: updateCourseDto,
    });

    await this.clearCourseCache();

    return {
      message: 'Course updated successfully',
      course: updatedCourse,
    };
  }

  // DELETE COURSE
  async deleteCourse(id: string, userId: string) {
    const course = await this.prisma.course.findUnique({
      where: { id },
    });

    if (!course) {
      throw new NotFoundException('Course not found');
    }

    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user || !user.isActive) {
      throw new ForbiddenException('User not authorized');
    }

    if (
      user.role !== 'ADMIN' &&
      course.instructorId !== userId
    ) {
      throw new ForbiddenException(
        'You cannot delete this course',
      );
    }

    await this.prisma.course.delete({
      where: { id },
    });

    await this.clearCourseCache();

    return {
      message: 'Course deleted successfully',
    };
  }

  // CHANGE COURSE STATUS
  async changeStatus(
    id: string,
    status: CourseStatus,
    userId: string,
  ) {
    const course = await this.prisma.course.findUnique({
      where: { id },
    });

    if (!course) {
      throw new NotFoundException('Course not found');
    }

    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });

    if (
      !user?.isActive ||
      (user.role !== 'ADMIN' && course.instructorId !== userId)
    ) {
      throw new ForbiddenException(
        'You cannot change this course status',
      );
    }

    if (status === CourseStatus.PUBLISHED) {
      const lessonCount = await this.prisma.lesson.count({
        where: { courseId: id },
      });

      if (lessonCount === 0) {
        throw new ForbiddenException(
          'A course must have at least one lesson before publishing',
        );
      }
    }

    const updatedCourse = await this.prisma.course.update({
      where: { id },
      data: { status },
    });

    await this.clearCourseCache();

    return updatedCourse;
  }
}
