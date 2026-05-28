import { Controller, Get, Query, Param, UseGuards, Request } from '@nestjs/common';
import { LeaderboardService } from './leaderboard.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@Controller('leaderboards')
export class LeaderboardController {
  constructor(private readonly leaderboardService: LeaderboardService) {}

  @Get('global')
  async getGlobalLeaderboard(
    @Query('game') game: string = 'chess',
    @Query('page') page: string = '1',
    @Query('limit') limit: string = '20',
  ) {
    return this.leaderboardService.getGlobalLeaderboard(
      game,
      parseInt(page),
      parseInt(limit),
    );
  }

  @Get('university/:university_id')
  async getUniversityLeaderboard(
    @Param('university_id') university_id: string,
    @Query('game') game: string = 'chess',
    @Query('page') page: string = '1',
    @Query('limit') limit: string = '20',
  ) {
    return this.leaderboardService.getUniversityLeaderboard(
      university_id,
      game,
      parseInt(page),
      parseInt(limit),
    );
  }

  @Get('universities')
  async getUniversityRankings() {
    return this.leaderboardService.getUniversityRankings();
  }

  @UseGuards(JwtAuthGuard)
  @Get('nearby')
  async getNearbyPlayers(
    @Query('game') game: string = 'chess',
    @Request() req: any,
  ) {
    return this.leaderboardService.getNearbyPlayers(req.user.id, game);
  }
}
