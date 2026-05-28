import { Controller, Get, Post, Body, Param, Query, UseGuards, Request } from '@nestjs/common';
import { TournamentsService } from './tournaments.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { TournamentFormat, TournamentScope } from './tournament.entity';

@Controller('tournaments')
export class TournamentsController {
  constructor(private readonly tournamentsService: TournamentsService) {}

  @Get()
  async list(
    @Query('status') status?: string,
    @Query('game_type') game_type?: string,
    @Query('scope') scope?: string,
    @Query('university_id') university_id?: string,
  ) {
    return this.tournamentsService.list({
      status: status as any,
      game_type,
      scope,
      university_id,
    });
  }

  @Get(':id')
  async getById(@Param('id') id: string) {
    return this.tournamentsService.getById(id);
  }

  @UseGuards(JwtAuthGuard)
  @Post()
  async create(@Body() dto: any, @Request() req: any) {
    // Check if user is organizer or admin
    const user = req.user;
    if (user.account_type !== 'organizer' && user.account_type !== 'admin') {
      throw new Error('Unauthorized: Only organizers and admins can create tournaments');
    }

    return this.tournamentsService.create(dto, user.id);
  }

  @UseGuards(JwtAuthGuard)
  @Post(':id/register')
  async register(@Param('id') id: string, @Request() req: any) {
    return this.tournamentsService.register(id, req.user.id);
  }

  @UseGuards(JwtAuthGuard)
  @Post(':id/check-in')
  async checkIn(@Param('id') id: string, @Request() req: any) {
    return this.tournamentsService.checkIn(id, req.user.id);
  }

  @Get(':id/bracket')
  async getBracket(@Param('id') id: string) {
    const tournament = await this.tournamentsService.getById(id);
    return tournament.bracket;
  }

  @UseGuards(JwtAuthGuard)
  @Post(':id/result')
  async reportResult(
    @Param('id') tournament_id: string,
    @Body() body: { match_id: string; winner_id: string },
    @Request() req: any,
  ) {
    // Check if user is organizer
    const tournament = await this.tournamentsService.getById(tournament_id);
    if (tournament.organizer_id !== req.user.id && req.user.account_type !== 'admin') {
      throw new Error('Unauthorized: Only tournament organizer can report results');
    }

    return this.tournamentsService.reportResult(body.match_id, body.winner_id, tournament_id);
  }
}
