import { Controller, Get, Param } from '@nestjs/common';
import { MatchesService } from './matches.service';

@Controller('matches')
export class MatchesController {
  constructor(private readonly svc: MatchesService) {}

  @Get()
  recent() { return this.svc.recent(); }

  @Get('user/:userId')
  forUser(@Param('userId') id: string) { return this.svc.forUser(id); }

  @Get(':id')
  getById(@Param('id') id: string) { return this.svc.findById(id); }
}
