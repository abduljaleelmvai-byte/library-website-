import {
  Body,
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
  Res,
  UseGuards,
} from '@nestjs/common';
import { Response } from 'express';
import { EnquiriesService } from './enquiries.service';
import { CreateEnquiryDto } from './dto/create-enquiry.dto';
import { AssignStudentDto } from './dto/assign-student.dto';
import { AdminNotesDto } from './dto/admin-notes.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { AuthUser, CurrentUser } from '../auth/decorators/current-user.decorator';
import { EnquiryStatus } from '../entities/enquiry.entity';

@Controller('enquiries')
export class EnquiriesController {
  constructor(private readonly enquiriesService: EnquiriesService) {}

  @Post()
  create(@Body() dto: CreateEnquiryDto) {
    return this.enquiriesService.create(dto);
  }

  @UseGuards(JwtAuthGuard)
  @Get()
  findAll(
    @Query('status') status?: EnquiryStatus,
    @Query('palliative') palliative?: string,
  ) {
    return this.enquiriesService.findAll(status, palliative);
  }

  @UseGuards(JwtAuthGuard)
  @Get('analytics')
  getAnalytics() {
    return this.enquiriesService.getAnalytics();
  }

  @UseGuards(JwtAuthGuard)
  @Get('analytics/export')
  async exportAnalytics(
    @Res() res: Response,
    @Query('search') search?: string,
    @Query('dateFrom') dateFrom?: string,
    @Query('dateTo') dateTo?: string,
    @Query('type') type?: string,
    @Query('status') status?: string,
    @Query('sortBy') sortBy?: string,
    @Query('sortOrder') sortOrder?: string,
  ) {
    const buffer = await this.enquiriesService.exportAnalyticsExcel({
      search,
      dateFrom,
      dateTo,
      type,
      status,
      sortBy,
      sortOrder,
    });
    res.setHeader(
      'Content-Type',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    );
    res.setHeader(
      'Content-Disposition',
      'attachment; filename="dhohss-nss-301-analytics.xlsx"',
    );
    res.send(buffer);
  }

  @UseGuards(JwtAuthGuard)
  @Patch(':id/approve')
  approve(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() user: AuthUser,
    @Body() dto?: AdminNotesDto,
  ) {
    return this.enquiriesService.approve(id, user.id, dto);
  }

  @UseGuards(JwtAuthGuard)
  @Patch(':id/assign-student')
  assignStudent(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: AssignStudentDto,
  ) {
    return this.enquiriesService.assignStudent(id, dto);
  }

  @UseGuards(JwtAuthGuard)
  @Patch(':id/deliver')
  deliver(@Param('id', ParseUUIDPipe) id: string, @Body() dto?: AdminNotesDto) {
    return this.enquiriesService.markDelivered(id, dto);
  }

  @UseGuards(JwtAuthGuard)
  @Patch(':id/return')
  markReturned(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto?: AdminNotesDto,
  ) {
    return this.enquiriesService.markReturned(id, dto);
  }

  @UseGuards(JwtAuthGuard)
  @Patch(':id/reject')
  reject(@Param('id', ParseUUIDPipe) id: string, @Body() dto?: AdminNotesDto) {
    return this.enquiriesService.reject(id, dto);
  }
}
