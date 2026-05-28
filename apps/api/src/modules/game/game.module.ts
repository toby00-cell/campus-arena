import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Match } from '../matches/match.entity';
import { GameGateway } from './game.gateway';
import { ChessAnalysisService } from './chess-analysis.service';
import { WhotService } from '../games/whot/whot.service';

@Module({
  imports: [TypeOrmModule.forFeature([Match])],
  providers: [GameGateway, ChessAnalysisService, WhotService],
  exports: [ChessAnalysisService, WhotService],
})
export class GameModule {}
