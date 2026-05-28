import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { University } from './university.entity';

@Injectable()
export class UniversitiesService {
  constructor(@InjectRepository(University) private readonly repo: Repository<University>) {}
  list() { return this.repo.find({ where: { is_active: true }, order: { name: 'ASC' } }); }
  get(id: string) { return this.repo.findOne({ where: { id } }); }
  
  async getUniversityDetails(id: string) {
    const university = await this.repo.findOne({ where: { id } });
    if (!university) {
      throw new NotFoundException('University not found');
    }
    
    // Mock data for top players, tournaments, and matches
    // In production, these would be fetched from their respective repositories
    return {
      university,
      top_players: [],
      active_tournaments: [],
      recent_matches: [],
    };
  }
}
