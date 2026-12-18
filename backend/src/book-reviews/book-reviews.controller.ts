import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  NotFoundException,
  Param,
  ParseUUIDPipe,
  Post,
  Res,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { InjectRepository } from '@nestjs/typeorm';
import { Response } from 'express';
import { randomUUID } from 'crypto';
import { existsSync, mkdirSync } from 'fs';
import { unlink } from 'fs/promises';
import { diskStorage } from 'multer';
import { extname, join } from 'path';
import { Repository } from 'typeorm';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { VideoUploadGuard } from '../auth/guards/video-upload.guard';
import { ReviewVideo } from '../entities/review-video.entity';

export const VIDEO_DIR = join(
  process.env.UPLOAD_DIR || join(process.cwd(), 'uploads'),
  'videos',
);
/** Formats browsers can play, by file extension -> content type served back. */
const EXT_TYPES: Record<string, string> = {
  '.mp4': 'video/mp4',
  '.m4v': 'video/mp4',
  '.mov': 'video/quicktime',
  '.webm': 'video/webm',
  '.mkv': 'video/webm',
  '.ogv': 'video/ogg',
  '.ogg': 'video/ogg',
  '.3gp': 'video/3gpp',
  '.3g2': 'video/3gpp2',
};
/** Same formats by the type the browser reports (Windows sometimes reports none). */
const MIME_EXT: Record<string, string> = {
  'video/mp4': '.mp4',
  'video/x-m4v': '.m4v',
  'video/quicktime': '.mov',
  'video/webm': '.webm',
  'video/x-matroska': '.mkv',
  'video/ogg': '.ogv',
  'video/3gpp': '.3gp',
  'video/3gpp2': '.3g2',
};
/** Older formats browsers cannot play at all. */
const UNPLAYABLE = ['.avi', '.wmv', '.flv', '.mpg', '.mpeg', '.vob', '.mts', '.m2ts'];
const MAX_MB = 1024;

function videoExt(file: { originalname?: string; mimetype: string }): string | null {
  const ext = extname(file.originalname || '').toLowerCase();
  if (EXT_TYPES[ext]) return ext;
  return MIME_EXT[file.mimetype] || null;
}

function toDto(v: ReviewVideo) {
  return {
    id: v.id,
    title: v.title,
    description: v.description,
    mimeType: v.mimeType,
    sizeBytes: Number(v.sizeBytes),
    createdAt: v.createdAt,
    videoUrl: `/api/book-reviews/${v.id}/video`,
  };
}

@Controller('book-reviews')
export class BookReviewsController {
  constructor(
    @InjectRepository(ReviewVideo)
    private readonly repo: Repository<ReviewVideo>,
  ) {
    mkdirSync(VIDEO_DIR, { recursive: true });
  }

  @Get()
  async findAll() {
    const rows = await this.repo.find({ order: { createdAt: 'DESC' } });
    return rows.map(toDto);
  }

  /** Streams the video; express handles Range requests so seeking works. */
  @Get(':id/video')
  async video(@Param('id', ParseUUIDPipe) id: string, @Res() res: Response) {
    const row = await this.repo.findOne({ where: { id } });
    const path = row && join(VIDEO_DIR, row.fileName);
    if (!row || !path || !existsSync(path)) {
      throw new NotFoundException('Video not found');
    }
    res.sendFile(path, {
      headers: { 'Content-Type': row.mimeType },
      maxAge: '7d',
    });
  }

  @UseGuards(JwtAuthGuard, VideoUploadGuard)
  @Post()
  @UseInterceptors(
    FileInterceptor('file', {
      storage: diskStorage({
        destination: (_req, _file, cb) => {
          mkdirSync(VIDEO_DIR, { recursive: true });
          cb(null, VIDEO_DIR);
        },
        filename: (_req, file, cb) => cb(null, randomUUID() + videoExt(file)),
      }),
      limits: { fileSize: MAX_MB * 1024 * 1024 },
      fileFilter: (_req, file, cb) => {
        if (videoExt(file)) return cb(null, true);
        const ext = extname(file.originalname || '').toLowerCase();
        cb(
          new BadRequestException(
            UNPLAYABLE.includes(ext)
              ? `${ext.toUpperCase().slice(1)} videos cannot play in web browsers. Please convert it to MP4 first.`
              : 'Please choose a video file (MP4, MOV, WebM, MKV, 3GP or OGG).',
          ),
          false,
        );
      },
    }),
  )
  async create(
    @UploadedFile() file?: Express.Multer.File,
    @Body('title') title?: string,
    @Body('description') description?: string,
  ) {
    if (!file) throw new BadRequestException('Please attach a video file');
    const cleanTitle = (title || '').trim().slice(0, 200);
    if (cleanTitle.length < 2) {
      await unlink(file.path).catch(() => {});
      throw new BadRequestException('Please give the review a title');
    }
    const saved = await this.repo.save(
      this.repo.create({
        title: cleanTitle,
        description: (description || '').trim() || null,
        fileName: file.filename,
        mimeType: EXT_TYPES[extname(file.filename)] || 'video/mp4',
        sizeBytes: String(file.size),
      }),
    );
    return toDto(saved);
  }

  @UseGuards(JwtAuthGuard, VideoUploadGuard)
  @Delete(':id')
  async remove(@Param('id', ParseUUIDPipe) id: string) {
    const row = await this.repo.findOne({ where: { id } });
    if (!row) throw new NotFoundException('Video not found');
    await this.repo.delete(id);
    await unlink(join(VIDEO_DIR, row.fileName)).catch(() => {});
    return { deleted: true };
  }
}
