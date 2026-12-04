import { IsInt, IsNotEmpty, IsOptional, IsString, Min } from 'class-validator';
import { CreateCourseDto } from './course.dto';

export class CreateCourseWithLessonDto extends CreateCourseDto {
  @IsString() @IsNotEmpty() lessonTitle: string;
  @IsOptional() @IsString() lessonDescription?: string;
  @IsOptional() @IsString() lessonContent?: string;
  @IsOptional() @IsString() videoUrl?: string;
  @IsInt() @Min(1) lessonOrder: number;
}
