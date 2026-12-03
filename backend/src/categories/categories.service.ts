
import {
  Injectable,
  ConflictException,
  ForbiddenException,
  NotFoundException,
  Inject,
} from '@nestjs/common';

import { CACHE_MANAGER } from '@nestjs/cache-manager';
import type { Cache } from 'cache-manager';

import { UpdateCategoryDto } from './dto/update-category.dto';
import { PrismaService } from '../prisma/prisma.service';
import { CreateCategoryDto } from './dto/create-category.dto';

@Injectable()
export class CategoriesService {
  constructor(
    private prisma: PrismaService,
    @Inject(CACHE_MANAGER) private cacheManager: Cache,
  ) {}

  // CLEAR CATEGORY CACHE
  private async clearCategoryCache() {
    await this.cacheManager.del('categories:all');
  }

  // CREATE CATEGORY
  async createCategory(
    createCategoryDto: CreateCategoryDto,
    userId: string,
  ) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user || !user.isActive) {
      throw new ForbiddenException('User not authorized');
    }

    if (user.role !== 'ADMIN') {
      throw new ForbiddenException(
        'Only admins can create categories',
      );
    }

    const existingCategory =
      await this.prisma.category.findUnique({
        where: { name: createCategoryDto.name },
      });

    if (existingCategory) {
      throw new ConflictException('Category already exists');
    }

    const category = await this.prisma.category.create({
      data: createCategoryDto,
    });

    await this.clearCategoryCache();

    return {
      message: 'Category created successfully',
      category,
    };
  }

  // GET ALL CATEGORIES WITH REDIS CACHE
  async getAllCategories() {
    const cacheKey = 'categories:all';

    const cachedCategories =
      await this.cacheManager.get<any>(cacheKey);

    if (cachedCategories) {
      console.log('Categories fetched from Redis cache');
      return cachedCategories;
    }

    const categories = await this.prisma.category.findMany({
      orderBy: {
        createdAt: 'desc',
      },
      include: {
        courses: true,
      },
    });

    const response = {
      message: 'Categories fetched successfully',
      totalCategories: categories.length,
      categories,
    };

    await this.cacheManager.set(cacheKey, response, 60000);

    console.log('Categories fetched from PostgreSQL');

    return response;
  }

  // UPDATE CATEGORY
  async updateCategory(
    id: string,
    updateCategoryDto: UpdateCategoryDto,
    userId: string,
  ) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user || !user.isActive || user.role !== 'ADMIN') {
      throw new ForbiddenException(
        'Only admins can update categories',
      );
    }

    const category = await this.prisma.category.findUnique({
      where: { id },
    });

    if (!category) {
      throw new NotFoundException('Category not found');
    }

    if (updateCategoryDto.name) {
      const existingCategory =
        await this.prisma.category.findUnique({
          where: { name: updateCategoryDto.name },
        });

      if (existingCategory && existingCategory.id !== id) {
        throw new ConflictException(
          'Category name already exists',
        );
      }
    }

    const updatedCategory = await this.prisma.category.update({
      where: { id },
      data: updateCategoryDto,
    });

    await this.clearCategoryCache();

    return {
      message: 'Category updated successfully',
      category: updatedCategory,
    };
  }

  // DELETE CATEGORY
  async deleteCategory(id: string, userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user || !user.isActive || user.role !== 'ADMIN') {
      throw new ForbiddenException(
        'Only admins can delete categories',
      );
    }

    const category = await this.prisma.category.findUnique({
      where: { id },
    });

    if (!category) {
      throw new NotFoundException('Category not found');
    }

    const courseCount = await this.prisma.course.count({
      where: { categoryId: id },
    });

    if (courseCount > 0) {
      throw new ConflictException(
        'Cannot delete category because courses are associated with it',
      );
    }

    await this.prisma.category.delete({
      where: { id },
    });

    await this.clearCategoryCache();

    return {
      message: 'Category deleted successfully',
    };
  }
}
