import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Category } from '../entities/category.entity';
import { Book } from '../entities/book.entity';
import { CreateCategoryDto } from './dto/create-category.dto';
import { UpdateCategoryDto } from './dto/update-category.dto';

@Injectable()
export class CategoriesService {
  constructor(
    @InjectRepository(Category)
    private readonly categoriesRepo: Repository<Category>,
    @InjectRepository(Book)
    private readonly booksRepo: Repository<Book>,
  ) {}

  async findAll() {
    return this.categoriesRepo.find({
      order: { codeNumber: 'ASC' },
    });
  }

  async findByCodeNumber(codeNumber: number) {
    return this.categoriesRepo.findOne({ where: { codeNumber } });
  }

  async create(dto: CreateCategoryDto) {
    const existing = await this.categoriesRepo.findOne({
      where: { codeNumber: dto.codeNumber },
    });
    if (existing) {
      throw new ConflictException(
        `Category number ${dto.codeNumber} already exists (${existing.name})`,
      );
    }

    const category = this.categoriesRepo.create({
      codeNumber: dto.codeNumber,
      name: dto.name.trim(),
      nameMalayalam: dto.nameMalayalam?.trim() || null,
      description: dto.description?.trim() || null,
    });
    return this.categoriesRepo.save(category);
  }

  async update(id: string, dto: UpdateCategoryDto) {
    const category = await this.categoriesRepo.findOne({ where: { id } });
    if (!category) {
      throw new NotFoundException('Category not found');
    }

    if (
      dto.codeNumber !== undefined &&
      dto.codeNumber !== category.codeNumber
    ) {
      const conflict = await this.categoriesRepo.findOne({
        where: { codeNumber: dto.codeNumber },
      });
      if (conflict) {
        throw new ConflictException(
          `Category number ${dto.codeNumber} already exists (${conflict.name})`,
        );
      }
      category.codeNumber = dto.codeNumber;
    }

    if (dto.name !== undefined) {
      category.name = dto.name.trim();
    }
    if (dto.nameMalayalam !== undefined) {
      category.nameMalayalam = dto.nameMalayalam?.trim() || null;
    }
    if (dto.description !== undefined) {
      category.description = dto.description?.trim() || null;
    }

    return this.categoriesRepo.save(category);
  }

  async remove(id: string) {
    const category = await this.categoriesRepo.findOne({ where: { id } });
    if (!category) {
      throw new NotFoundException('Category not found');
    }

    const booksCount = await this.booksRepo.count({
      where: { categoryId: id },
    });
    if (booksCount > 0) {
      throw new BadRequestException(
        `Cannot delete category #${category.codeNumber} because ${booksCount} book(s) are assigned to it`,
      );
    }

    await this.categoriesRepo.remove(category);
    return { deleted: true, id };
  }
}
