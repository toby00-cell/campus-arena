import { Controller, Get, Param, Query, UseGuards, Request } from '@nestjs/common';
import { GameRatingsService } from './game-ratings.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@Controller('game-ratings')
export class GameRatingsController {
  constructor(private readonly svc: GameRatingsService) {}
  @Get('user/:userId') forUser(@Param('userId') id: string) { return this.svc.forUser(id); }
  @Get('user/:userId/:gameType') forUserByGame(@Param('userId') id: string, @Param('gameType') gameType: string) {
    return this.svc.forUserByGame(id, gameType);
  }
  @Get('leaderboard/:game') board(@Param('game') game: string, @Query('limit') limit?: string) {
    return this.svc.leaderboard(game, limit ? parseInt(limit, 10) : 100);
  }
}
