import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { LeaderboardService } from './leaderboard.service';
import { LeaderboardController } from './leaderboard.controller';
import { User } from '../users/user.entity';
import { GameRating } from '../game-ratings/game-rating.entity';
import { University } from '../universities/university.entity';

@Module({
  imports: [TypeOrmModule.forFeature([User, GameRating, University])],
  controllers: [LeaderboardController],
  providers: [LeaderboardService],
  exports: [LeaderboardService],
})
export class LeaderboardModule {}
