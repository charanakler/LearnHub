import { Body, Controller, Delete, Get, Param, Patch, Post, Request, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth/jwt-auth.guard';
import { CreateReviewDto } from './dto/create-review.dto';
import { ReviewsService } from './reviews.service';

@Controller('courses/:courseId/reviews')
export class ReviewsController {
  constructor(private readonly reviewsService: ReviewsService) {}
  @Get() list(@Param('courseId') courseId: string) { return this.reviewsService.list(courseId); }
  @Post() @UseGuards(JwtAuthGuard) create(@Param('courseId') courseId: string, @Body() dto: CreateReviewDto, @Request() req: any) { return this.reviewsService.create(courseId, dto, req.user.id); }
  @Patch(':id') @UseGuards(JwtAuthGuard) update(@Param('id') id: string, @Body() dto: CreateReviewDto, @Request() req: any) { return this.reviewsService.update(id, dto, req.user.id); }
  @Delete(':id') @UseGuards(JwtAuthGuard) remove(@Param('id') id: string, @Request() req: any) { return this.reviewsService.remove(id, req.user.id); }
}
