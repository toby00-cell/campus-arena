import { Controller, Get, Param } from '@nestjs/common';
import { UniversitiesService } from './universities.service';

@Controller('universities')
export class UniversitiesController {
  constructor(private readonly svc: UniversitiesService) {}
  @Get() list() { return this.svc.list(); }
  @Get(':id') get(@Param('id') id: string) { return this.svc.get(id); }
  @Get(':id/details')
  async getDetails(@Param('id') id: string) {
    return this.svc.getUniversityDetails(id);
  }
}
