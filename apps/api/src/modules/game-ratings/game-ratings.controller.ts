import { Controller, Get, Param, Query } from '@nestjs/common';
import { GameRatingsService } from './game-ratings.service';

@Controller('game-ratings')
export class GameRatingsController {
  constructor(private readonly svc: GameRatingsService) {}
  @Get('user/:userId') forUser(@Param('userId') id: string) { return this.svc.forUser(id); }
  @Get('leaderboard/:game') board(@Param('game') game: string, @Query('limit') limit?: string) {
    return this.svc.leaderboard(game, limit ? parseInt(limit, 10) : 100);
  }
}
