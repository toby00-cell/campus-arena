import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { TournamentsService } from './tournaments.service';
import { TournamentsController } from './tournaments.controller';
import { Tournament } from './tournament.entity';
import { TournamentParticipant } from './tournament-participant.entity';
import { User } from '../users/user.entity';
import { University } from '../universities/university.entity';
import { GameRating } from '../game-ratings/game-rating.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Tournament, TournamentParticipant, User, University, GameRating])],
  controllers: [TournamentsController],
  providers: [TournamentsService],
  exports: [TournamentsService],
})
export class TournamentsModule {}
