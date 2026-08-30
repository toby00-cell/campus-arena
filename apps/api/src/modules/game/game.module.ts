import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { JwtModule } from '@nestjs/jwt';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { Match } from '../matches/match.entity';
import { GameGateway } from './game.gateway';
import { ChessAnalysisService } from './chess-analysis.service';
import { WhotService } from '../games/whot/whot.service';

@Module({
  imports: [
    ConfigModule,
    TypeOrmModule.forFeature([Match]),
    JwtModule.registerAsync({
      imports: [ConfigModule],
      useFactory: (config: ConfigService) => ({
        secret: config.get('JWT_SECRET'),
      }),
      inject: [ConfigService],
    }),
  ],
  providers: [GameGateway, ChessAnalysisService, WhotService],
  exports: [ChessAnalysisService, WhotService],
})
export class GameModule {}
