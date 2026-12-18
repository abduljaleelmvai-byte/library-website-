import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ReviewVideo } from '../entities/review-video.entity';
import { BookReviewsController } from './book-reviews.controller';

@Module({
  imports: [TypeOrmModule.forFeature([ReviewVideo])],
  controllers: [BookReviewsController],
})
export class BookReviewsModule {}
