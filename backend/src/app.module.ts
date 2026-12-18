import { Controller, Get, Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { buildTypeOrmOptions } from './config/typeorm.config';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { CategoriesModule } from './categories/categories.module';
import { BooksModule } from './books/books.module';
import { EnquiriesModule } from './enquiries/enquiries.module';
import { NewArrivalsModule } from './new-arrivals/new-arrivals.module';
import { BookReviewsModule } from './book-reviews/book-reviews.module';
import { DonationsModule } from './donations/donations.module';

@Controller('health')
class HealthController {
  @Get()
  check() {
    return { status: 'ok', timestamp: new Date().toISOString() };
  }
}

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    TypeOrmModule.forRootAsync({
      useFactory: () => buildTypeOrmOptions(),
    }),
    AuthModule,
    UsersModule,
    CategoriesModule,
    BooksModule,
    EnquiriesModule,
    NewArrivalsModule,
    BookReviewsModule,
    DonationsModule,
  ],
  controllers: [HealthController],
})
export class AppModule {}
