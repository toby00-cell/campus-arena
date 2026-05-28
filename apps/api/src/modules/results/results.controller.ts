import { Controller, Post, Get, Body, Param, UseGuards, Request } from '@nestjs/common';
import { ResultsService } from './results.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@Controller('matches')
export class ResultsController {
  constructor(private readonly resultsService: ResultsService) {}

  @UseGuards(JwtAuthGuard)
  @Post(':id/submit-result')
  async submitResult(
    @Param('id') id: string,
    @Body() body: { winner_id: string; screenshot_url?: string },
    @Request() req: any,
  ) {
    return this.resultsService.submitResult(
      id,
      req.user.id,
      body.winner_id,
      body.screenshot_url,
    );
  }

  @UseGuards(JwtAuthGuard)
  @Get(':id/submissions')
  async getSubmissions(@Param('id') id: string) {
    return this.resultsService.getMatchSubmissions(id);
  }
}
