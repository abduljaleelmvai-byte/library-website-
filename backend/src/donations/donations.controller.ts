import {
  Body,
  Controller,
  Delete,
  Get,
  NotFoundException,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { BookDonation } from '../entities/book-donation.entity';
import { CreateDonationDto } from './dto/create-donation.dto';
import { UpdateDonationStatusDto } from './dto/update-donation-status.dto';

@Controller('donations')
export class DonationsController {
  constructor(
    @InjectRepository(BookDonation)
    private readonly repo: Repository<BookDonation>,
  ) {}

  /** Public: anyone can offer to donate books. */
  @Post()
  async create(@Body() dto: CreateDonationDto) {
    const saved = await this.repo.save(
      this.repo.create({
        donorName: dto.donorName.trim(),
        location: dto.location.trim(),
        phoneNumber: dto.phoneNumber.trim(),
        description: dto.description?.trim() || null,
      }),
    );
    return { id: saved.id, createdAt: saved.createdAt };
  }

  @UseGuards(JwtAuthGuard)
  @Get()
  findAll() {
    return this.repo.find({ order: { createdAt: 'DESC' } });
  }

  @UseGuards(JwtAuthGuard)
  @Patch(':id/status')
  async setStatus(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateDonationStatusDto,
  ) {
    const row = await this.repo.findOne({ where: { id } });
    if (!row) throw new NotFoundException('Donation not found');
    row.status = dto.status;
    return this.repo.save(row);
  }

  @UseGuards(JwtAuthGuard)
  @Delete(':id')
  async remove(@Param('id', ParseUUIDPipe) id: string) {
    const result = await this.repo.delete(id);
    if (!result.affected) throw new NotFoundException('Donation not found');
    return { deleted: true };
  }
}
