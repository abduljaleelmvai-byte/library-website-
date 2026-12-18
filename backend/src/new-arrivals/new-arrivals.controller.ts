import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseUUIDPipe,
  Post,
  Res,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { Response } from 'express';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { NewArrivalsService } from './new-arrivals.service';

const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

@Controller('new-arrivals')
export class NewArrivalsController {
  constructor(private readonly service: NewArrivalsService) {}

  @Get()
  findAll() {
    return this.service.findAll();
  }

  @Get(':id/image')
  async image(
    @Param('id', ParseUUIDPipe) id: string,
    @Res() res: Response,
  ) {
    const row = await this.service.findImage(id);
    res.setHeader('Content-Type', row.mimeType);
    res.setHeader('Cache-Control', 'public, max-age=604800, immutable');
    res.send(row.image);
  }

  @UseGuards(JwtAuthGuard)
  @Post()
  @UseInterceptors(
    FileInterceptor('file', { limits: { fileSize: 5 * 1024 * 1024 } }),
  )
  create(
    @UploadedFile() file?: Express.Multer.File,
    @Body('title') title?: string,
  ) {
    if (!file) {
      throw new BadRequestException('Please attach a cover image');
    }
    if (!ALLOWED_TYPES.includes(file.mimetype)) {
      throw new BadRequestException('Cover must be a JPG, PNG or WebP image');
    }
    const cleanTitle = (title || '').trim().slice(0, 200) || null;
    return this.service.create(cleanTitle, file.mimetype, file.buffer);
  }

  @UseGuards(JwtAuthGuard)
  @Delete(':id')
  remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.service.remove(id);
  }
}
