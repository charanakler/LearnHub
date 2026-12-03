import { IsInt, IsNotEmpty, IsOptional, IsString, IsUUID, Min } from 'class-validator';

export class UpdateLessonDto {
  @IsOptional() @IsString() @IsNotEmpty() title?: string;
  @IsOptional() @IsString() description?: string;
  @IsOptional() @IsString() videoUrl?: string;
  @IsOptional() @IsString() content?: string;
  @IsOptional() @IsInt() @Min(1) order?: number;
  @IsOptional() @IsUUID() courseId?: string;
}
