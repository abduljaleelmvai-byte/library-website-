import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
  Res,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { Response } from 'express';
import { BooksService } from './books.service';
import { CreateBookDto } from './dto/create-book.dto';
import { UpdateBookDto } from './dto/update-book.dto';
import { QueryBooksDto } from './dto/query-books.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { BookLanguage } from '../entities/book.entity';

@Controller('books')
export class BooksController {
  constructor(private readonly booksService: BooksService) {}

  @Get()
  findAll(@Query() query: QueryBooksDto) {
    return this.booksService.findAll(query);
  }

  @Get('template/:language')
  async downloadTemplate(
    @Param('language') languageParam: string,
    @Res() res: Response,
  ) {
    const upper = languageParam.toUpperCase();
    if (
      upper !== BookLanguage.MALAYALAM &&
      upper !== BookLanguage.ENGLISH
    ) {
      throw new BadRequestException(
        'Language must be malayalam or english',
      );
    }

    const language = upper as BookLanguage;
    const buffer = await this.booksService.generateTemplate(language);
    const filename =
      language === BookLanguage.MALAYALAM
        ? 'malayalam-books-template.xlsx'
        : 'english-books-template.xlsx';

    res.setHeader(
      'Content-Type',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    );
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    res.send(buffer);
  }

  @Get(':id')
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.booksService.findOne(id);
  }

  @UseGuards(JwtAuthGuard)
  @Post()
  create(@Body() dto: CreateBookDto) {
    return this.booksService.create(dto);
  }

  @UseGuards(JwtAuthGuard)
  @Post('upload/malayalam')
  @UseInterceptors(
    FileInterceptor('file', {
      limits: { fileSize: 10 * 1024 * 1024 },
    }),
  )
  uploadMalayalam(@UploadedFile() file?: Express.Multer.File) {
    if (!file) {
      throw new BadRequestException('Please attach an Excel (.xlsx) file');
    }
    return this.booksService.importFromExcel(
      file.buffer,
      BookLanguage.MALAYALAM,
    );
  }

  @UseGuards(JwtAuthGuard)
  @Post('upload/english')
  @UseInterceptors(
    FileInterceptor('file', {
      limits: { fileSize: 10 * 1024 * 1024 },
    }),
  )
  uploadEnglish(@UploadedFile() file?: Express.Multer.File) {
    if (!file) {
      throw new BadRequestException('Please attach an Excel (.xlsx) file');
    }
    return this.booksService.importFromExcel(
      file.buffer,
      BookLanguage.ENGLISH,
    );
  }

  @UseGuards(JwtAuthGuard)
  @Patch(':id')
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateBookDto,
  ) {
    return this.booksService.update(id, dto);
  }

  @UseGuards(JwtAuthGuard)
  @Delete(':id')
  remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.booksService.remove(id);
  }
}
