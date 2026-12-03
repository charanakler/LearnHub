import {
  Controller,
  Post,
  Body,
  UseGuards,
  Request,
  Get,Patch,Param,Delete,
} from '@nestjs/common';

import { UpdateCategoryDto } from './dto/update-category.dto';
import { CategoriesService } from './categories.service';
import { CreateCategoryDto } from './dto/create-category.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth/jwt-auth.guard';

@Controller('categories')
export class CategoriesController {
  constructor(
    private categoriesService: CategoriesService,
  ) {}

  // CREATE CATEGORY
  @Post()
  @UseGuards(JwtAuthGuard)
  createCategory(
    @Body() createCategoryDto: CreateCategoryDto,
    @Request() req: any,
  ) {
    return this.categoriesService.createCategory(
      createCategoryDto,
      req.user.id,
    );
  }
  // GET ALL CATEGORIES
@Get()
getAllCategories() {
  return this.categoriesService.getAllCategories();
}

// UPDATE CATEGORY
@Patch(':id')
@UseGuards(JwtAuthGuard)
updateCategory(
  @Param('id') id: string,
  @Body() updateCategoryDto: UpdateCategoryDto,
  @Request() req: any,
) {
  return this.categoriesService.updateCategory(
    id,
    updateCategoryDto,
    req.user.id,
  );
}

// DELETE CATEGORY
@Delete(':id')
@UseGuards(JwtAuthGuard)
deleteCategory(
  @Param('id') id: string,
  @Request() req: any,
) {
  return this.categoriesService.deleteCategory(
    id,
    req.user.id,
  );
}
}