import { Controller, Get, Param, UseGuards, Request } from '@nestjs/common';
import { UsersService } from './users.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@Controller('users')
export class UsersController {
  constructor(private readonly users: UsersService) {}

  @UseGuards(JwtAuthGuard)
  @Get('me/notifications/count')
  async getNotificationCount(@Request() req: any) {
    return { count: 0 };
  }

  @Get('username/:username')
  async getByUsername(@Param('username') username: string) {
    return this.users.getPublicProfile(username);
  }

  @Get(':id')
  get(@Param('id') id: string) {
    return this.users.findById(id);
  }
}
