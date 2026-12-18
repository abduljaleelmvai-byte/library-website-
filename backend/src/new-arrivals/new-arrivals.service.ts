import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { NewArrival } from '../entities/new-arrival.entity';

@Injectable()
export class NewArrivalsService {
  constructor(
    @InjectRepository(NewArrival)
    private readonly repo: Repository<NewArrival>,
  ) {}

  /** Newest first, without the image bytes. */
  async findAll() {
    const rows = await this.repo.find({ order: { createdAt: 'DESC' } });
    return rows.map((r) => ({
      id: r.id,
      title: r.title,
      createdAt: r.createdAt,
      imageUrl: `/api/new-arrivals/${r.id}/image`,
    }));
  }

  async findImage(id: string) {
    const row = await this.repo
      .createQueryBuilder('a')
      .addSelect('a.image')
      .where('a.id = :id', { id })
      .getOne();
    if (!row) throw new NotFoundException('Cover not found');
    return row;
  }

  async create(title: string | null, mimeType: string, image: Buffer) {
    const saved = await this.repo.save(
      this.repo.create({ title, mimeType, image }),
    );
    return {
      id: saved.id,
      title: saved.title,
      createdAt: saved.createdAt,
      imageUrl: `/api/new-arrivals/${saved.id}/image`,
    };
  }

  async remove(id: string) {
    const result = await this.repo.delete(id);
    if (!result.affected) throw new NotFoundException('Cover not found');
    return { deleted: true };
  }
}
