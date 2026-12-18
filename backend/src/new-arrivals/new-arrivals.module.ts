import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { NewArrival } from '../entities/new-arrival.entity';
import { NewArrivalsController } from './new-arrivals.controller';
import { NewArrivalsService } from './new-arrivals.service';

@Module({
  imports: [TypeOrmModule.forFeature([NewArrival])],
  controllers: [NewArrivalsController],
  providers: [NewArrivalsService],
})
export class NewArrivalsModule {}
