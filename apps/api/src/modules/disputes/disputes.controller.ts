import { Controller, Get, Post, Body, Param, Query, UseGuards } from '@nestjs/common';
import { DisputesService } from './disputes.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { AdminGuard } from '../auth/guards/admin.guard';
import { DisputeStatus } from './match-dispute.entity';

@Controller('admin/disputes')
@UseGuards(JwtAuthGuard, AdminGuard)
export class DisputesController {
  constructor(private readonly disputesService: DisputesService) {}

  @Get()
  async list(@Query('status') status?: DisputeStatus) {
    return this.disputesService.list(status);
  }

  @Post(':id/resolve')
  async resolve(
    @Param('id') id: string,
    @Body() body: { winner_id: string; admin_note: string },
  ) {
    return this.disputesService.resolve(id, body.winner_id, body.admin_note);
  }
}
