import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { GameRating } from './game-rating.entity';
import { GameRatingsController } from './game-ratings.controller';
import { GameRatingsService } from './game-ratings.service';

@Module({
  imports: [TypeOrmModule.forFeature([GameRating])],
  controllers: [GameRatingsController],
  providers: [GameRatingsService],
  exports: [GameRatingsService],
})
export class GameRatingsModule {}
