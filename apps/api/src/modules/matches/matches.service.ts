import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Match } from './match.entity';
import { Glicko2Service } from '../ratings/glicko2.service';

@Injectable()
export class MatchesService {
  constructor(
    @InjectRepository(Match) private readonly repo: Repository<Match>,
    private glicko2Service: Glicko2Service,
  ) {}

  findById(id: string) {
    return this.repo.findOne({ where: { id } });
  }

  forUser(user_id: string) {
    return this.repo.createQueryBuilder('m')
      .where('m.player_1_id = :id OR m.player_2_id = :id', { id: user_id })
      .orderBy('m.created_at', 'DESC').limit(50).getMany();
  }

  async recent(limit = 50) {
    try {
      return await this.repo.find({ order: { created_at: 'DESC' }, take: limit });
    } catch (error) {
      return [];
    }
  }

  async saveMatchResult(matchId: string, result: string, winnerId?: string) {
    const match = await this.repo.findOne({ where: { id: matchId } });
    if (!match) throw new Error('Match not found');

    match.result = result;
    match.winner_id = winnerId;
    match.ended_at = new Date();
    match.duration_seconds = Math.floor(
      (new Date().getTime() - new Date(match.started_at || new Date()).getTime()) / 1000
    );

    await this.repo.save(match);

    if (match.is_rated) {
      await this.glicko2Service.processMatchResult(matchId);
    }

    return match;
  }
}
