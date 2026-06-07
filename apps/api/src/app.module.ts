import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { dataSourceOptions } from './data-source';
import { UsersModule } from './modules/users/users.module';
import { UniversitiesModule } from './modules/universities/universities.module';
import { GameRatingsModule } from './modules/game-ratings/game-ratings.module';
import { MatchesModule } from './modules/matches/matches.module';
import { AuthModule } from './modules/auth/auth.module';
import { SeedsModule } from './seeds/seeds.module';
import { LeaderboardModule } from './modules/leaderboard/leaderboard.module';
import { RatingsModule } from './modules/ratings/ratings.module';
import { TournamentsModule } from './modules/tournaments/tournaments.module';
import { GameModule } from './modules/game/game.module';
import { WhotModule } from './modules/games/whot/whot.module';
import { HealthController } from './health/health.controller';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    TypeOrmModule.forRoot(dataSourceOptions),
    UsersModule,
    UniversitiesModule,
    GameRatingsModule,
    MatchesModule,
    AuthModule,
    SeedsModule,
    LeaderboardModule,
    RatingsModule,
    TournamentsModule,
    GameModule,
    WhotModule,
  ],
  controllers: [HealthController],
})
export class AppModule {}
