import {
  BadRequestException,
  ConflictException,
  Injectable,
  Logger,
  NotFoundException,
  OnApplicationBootstrap,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcryptjs';
import { User, UserRole } from '../entities/user.entity';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';

@Injectable()
export class UsersService implements OnApplicationBootstrap {
  private readonly logger = new Logger(UsersService.name);

  constructor(
    @InjectRepository(User)
    private readonly usersRepo: Repository<User>,
  ) {}

  async onApplicationBootstrap() {
    await this.seedInitialSuperAdmin();
  }

  private async seedInitialSuperAdmin() {
    try {
      const existingSuperAdmin = await this.usersRepo.findOne({
        where: { role: UserRole.SUPER_ADMIN },
      });
      if (existingSuperAdmin) {
        return;
      }

      const email = (
        process.env.ADMIN_EMAIL || 'admin@library.local'
      ).toLowerCase();
      const password = process.env.ADMIN_PASSWORD || 'Admin@123';
      const name = process.env.ADMIN_NAME || 'Main Library Admin';

      const existingByEmail = await this.usersRepo.findOne({ where: { email } });
      if (existingByEmail) {
        return;
      }

      const passwordHash = await bcrypt.hash(password, 10);
      const user = this.usersRepo.create({
        name,
        email,
        passwordHash,
        role: UserRole.SUPER_ADMIN,
        isActive: true,
      });
      await this.usersRepo.save(user);
      this.logger.log(`Seeded initial Super Admin account: ${email}`);
    } catch (error) {
      this.logger.warn(
        `Could not seed initial Super Admin yet (ensure migrations have run): ${(error as Error).message}`,
      );
    }
  }

  async findAll() {
    return this.usersRepo.find({
      order: { createdAt: 'ASC' },
    });
  }

  async create(dto: CreateUserDto) {
    const email = dto.email.trim().toLowerCase();
    const existing = await this.usersRepo.findOne({ where: { email } });
    if (existing) {
      throw new ConflictException('A user with this email already exists');
    }

    const passwordHash = await bcrypt.hash(dto.password, 10);
    const user = this.usersRepo.create({
      name: dto.name.trim(),
      email,
      passwordHash,
      role: dto.role || UserRole.ADMIN,
      isActive: true,
      canUploadVideos: dto.canUploadVideos ?? false,
    });

    const saved = await this.usersRepo.save(user);
    return {
      id: saved.id,
      name: saved.name,
      email: saved.email,
      role: saved.role,
      isActive: saved.isActive,
      canUploadVideos: saved.canUploadVideos,
      createdAt: saved.createdAt,
      updatedAt: saved.updatedAt,
    };
  }

  async update(id: string, dto: UpdateUserDto, actorId: string) {
    const user = await this.usersRepo.findOne({ where: { id } });
    if (!user) {
      throw new NotFoundException('User not found');
    }

    if (id === actorId && dto.isActive === false) {
      throw new BadRequestException('You cannot deactivate your own account');
    }

    if (dto.name !== undefined) {
      user.name = dto.name.trim();
    }
    if (dto.role !== undefined) {
      user.role = dto.role;
    }
    if (dto.isActive !== undefined) {
      user.isActive = dto.isActive;
    }
    if (dto.canUploadVideos !== undefined) {
      user.canUploadVideos = dto.canUploadVideos;
    }
    if (dto.password) {
      user.passwordHash = await bcrypt.hash(dto.password, 10);
    }

    const saved = await this.usersRepo.save(user);
    return {
      id: saved.id,
      name: saved.name,
      email: saved.email,
      role: saved.role,
      isActive: saved.isActive,
      canUploadVideos: saved.canUploadVideos,
      createdAt: saved.createdAt,
      updatedAt: saved.updatedAt,
    };
  }

  async remove(id: string, actorId: string) {
    if (id === actorId) {
      throw new BadRequestException('You cannot delete your own account');
    }
    const user = await this.usersRepo.findOne({ where: { id } });
    if (!user) {
      throw new NotFoundException('User not found');
    }
    await this.usersRepo.remove(user);
    return { deleted: true, id };
  }
}
