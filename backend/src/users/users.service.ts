
import {
  ForbiddenException,
  Injectable,
  NotFoundException,
  Inject,
} from '@nestjs/common';

import { CACHE_MANAGER } from '@nestjs/cache-manager';
import type { Cache } from 'cache-manager';

import { PrismaService } from '../prisma/prisma.service';
import { UpdateUserDto } from './dto/update-user.dto';

@Injectable()
export class UsersService {
  constructor(
    private readonly prisma: PrismaService,
    @Inject(CACHE_MANAGER) private cacheManager: Cache,
  ) {}

  // CHECK ADMIN PERMISSION
  private async assertAdmin(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user?.isActive || user.role !== 'ADMIN') {
      throw new ForbiddenException('Admin access required');
    }
  }

  // GET ALL USERS
  async findAll(adminId: string) {
    await this.assertAdmin(adminId);

    return this.prisma.user.findMany({
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        firstName: true,
        lastName: true,
        email: true,
        role: true,
        isActive: true,
        createdAt: true,
      },
    });
  }

  // UPDATE USER
  async update(id: string, dto: UpdateUserDto, adminId: string) {
    await this.assertAdmin(adminId);

    if (id === adminId && dto.isActive === false) {
      throw new ForbiddenException(
        'You cannot deactivate yourself',
      );
    }

    const user = await this.prisma.user.findUnique({
      where: { id },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    const updatedUser = await this.prisma.user.update({
      where: { id },
      data: dto,
      select: {
        id: true,
        firstName: true,
        lastName: true,
        email: true,
        role: true,
        isActive: true,
      },
    });

    // CLEAR UPDATED USER CACHE
    await this.cacheManager.del(`user:${id}`);

    console.log('User Redis cache cleared');

    return updatedUser;
  }

  async remove(id: string, adminId: string) {
    await this.assertAdmin(adminId);

    if (id === adminId) {
      throw new ForbiddenException('You cannot delete your own admin account');
    }

    const user = await this.prisma.user.findUnique({
      where: { id },
      include: { courses: { select: { id: true, title: true } } },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    if (user.courses.length > 0) {
      throw new ForbiddenException('This instructor has courses. Reassign or delete the courses before deleting the user.');
    }

    await this.prisma.$transaction(async (tx) => {
      await tx.lessonProgress.deleteMany({ where: { studentId: id } });
      await tx.enrollment.deleteMany({ where: { studentId: id } });
      await tx.user.delete({ where: { id } });
    });

    await this.cacheManager.del(`user:${id}`);
    return { message: 'User deleted successfully', id };
  }
}
