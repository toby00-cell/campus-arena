import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Glicko2Service } from './glicko2.service';
import { Match } from '../matches/match.entity';
import { GameRating } from '../game-ratings/game-rating.entity';
import { LeaderboardModule } from '../leaderboard/leaderboard.module';

@Module({
  imports: [TypeOrmModule.forFeature([Match, GameRating]), LeaderboardModule],
  providers: [Glicko2Service],
  exports: [Glicko2Service],
})
export class RatingsModule {}
