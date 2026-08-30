import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { GameRating } from './game-rating.entity';

@Injectable()
export class GameRatingsService {
  constructor(@InjectRepository(GameRating) private readonly repo: Repository<GameRating>) {}
  forUser(user_id: string) { return this.repo.find({ where: { user_id } }); }
  forUserByGame(user_id: string, game_type: string) {
    return this.repo.findOne({ where: { user_id, game_type } });
  }
  leaderboard(game_type: string, limit = 100) {
    return this.repo.find({ where: { game_type }, order: { rating: 'DESC' }, take: limit });
  }
}
