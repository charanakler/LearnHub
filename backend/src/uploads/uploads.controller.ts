import { BadRequestException, Controller, Get, Param, Post, Res, UploadedFile, UseGuards, UseInterceptors } from '@nestjs/common';
import type { Response } from 'express';
import { FileInterceptor } from '@nestjs/platform-express';
// Multer is provided by @nestjs/platform-express; keep the upload adapter local.
const { diskStorage } = require('multer');
import { extname, join } from 'path';
import { mkdirSync } from 'fs';
import { randomUUID } from 'crypto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth/jwt-auth.guard';

const uploadDirectory = join(process.cwd(), 'uploads');
mkdirSync(uploadDirectory, { recursive: true });

@Controller('uploads')
export class UploadsController {
  @Get(':filename')
  @UseGuards(JwtAuthGuard)
  get(@Param('filename') filename: string, @Res() res: Response) {
    return res.sendFile(filename, { root: uploadDirectory });
  }

  @Post()
  @UseGuards(JwtAuthGuard)
  @UseInterceptors(FileInterceptor('file', {
    storage: diskStorage({ destination: uploadDirectory, filename: (_req: any, file: any, cb: any) => cb(null, `${randomUUID()}${extname(file.originalname).toLowerCase()}`) }),
    limits: { fileSize: 50 * 1024 * 1024 },
    fileFilter: (_req, file, cb) => cb(null, /^(image|video|application\/pdf)$/.test(file.mimetype)),
  }))
  upload(@UploadedFile() file: any) {
    if (!file) throw new BadRequestException('Supported image, video, or PDF file is required');
    return { filename: file.filename, path: `/uploads/${file.filename}`, mimeType: file.mimetype, size: file.size };
  }
}
