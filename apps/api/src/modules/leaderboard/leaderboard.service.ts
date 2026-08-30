import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import Redis from 'ioredis';
import { User } from '../users/user.entity';
import { GameRating } from '../game-ratings/game-rating.entity';
import { University } from '../universities/university.entity';

@Injectable()
export class LeaderboardService {
  private redis: Redis;

  constructor(
    @InjectRepository(User)
    private usersRepository: Repository<User>,
    @InjectRepository(GameRating)
    private gameRatingsRepository: Repository<GameRating>,
    @InjectRepository(University)
    private universitiesRepository: Repository<University>,
  ) {
    this.redis = new Redis(process.env.REDIS_URL || 'redis://localhost:6379');
  }

  async updatePlayerRating(user_id: string, game_type: string, new_rating: number) {
    // Update Redis sorted sets
    const globalKey = `leaderboard:global:${game_type}`;
    const user = await this.usersRepository.findOne({
      where: { id: user_id },
      select: ['university_id'],
    });

    if (user?.university_id) {
      const universityKey = `leaderboard:university:${user.university_id}:${game_type}`;
      await this.redis.zadd(universityKey, new_rating, user_id);
    }

    await this.redis.zadd(globalKey, new_rating, user_id);

    // Update Postgres game_ratings table
    const gameRating = await this.gameRatingsRepository.findOne({
      where: { user_id, game_type },
    });

    if (gameRating) {
      gameRating.rating = new_rating;
      gameRating.last_game_at = new Date();
      await this.gameRatingsRepository.save(gameRating);
    } else {
      await this.gameRatingsRepository.save({
        user_id,
        game_type,
        rating: new_rating,
        last_game_at: new Date(),
      });
    }

    return { success: true };
  }

  async getGlobalLeaderboard(game_type: string, page: number = 1, limit: number = 20) {
    try {
      const globalKey = `leaderboard:global:${game_type}`;
      const start = (page - 1) * limit;
      const end = start + limit - 1;

      const rankedUsers = await this.redis.zrevrange(globalKey, start, end, 'WITHSCORES');
      
      if (rankedUsers.length === 0) {
        return { data: [], total: 0, page, limit };
      }

      const userIds: string[] = [];
      const scores: Record<string, number> = {};

      for (let i = 0; i < rankedUsers.length; i += 2) {
        const userId = rankedUsers[i];
        const score = parseFloat(rankedUsers[i + 1]);
        userIds.push(userId);
        scores[userId] = score;
      }

      const users = await this.usersRepository
        .createQueryBuilder('user')
        .leftJoinAndSelect('user.university', 'university')
        .where('user.id IN (:...userIds)', { userIds })
        .getMany();

      const total = await this.redis.zcard(globalKey);

      const leaderboard = users.map((user) => ({
        rank: start + userIds.indexOf(user.id) + 1,
        user_id: user.id,
        username: user.username,
        display_name: user.display_name,
        avatar_url: user.avatar_url,
        university: user.university,
        rating: scores[user.id],
      }));

      return { data: leaderboard, total, page, limit };
    } catch (error) {
      return { data: [], total: 0, page, limit };
    }
  }

  async getUniversityLeaderboard(university_id: string, game_type: string, page: number = 1, limit: number = 20) {
    const universityKey = `leaderboard:university:${university_id}:${game_type}`;
    const start = (page - 1) * limit;
    const end = start + limit - 1;

    const rankedUsers = await this.redis.zrevrange(universityKey, start, end, 'WITHSCORES');
    
    if (rankedUsers.length === 0) {
      return { data: [], total: 0, page, limit };
    }

    const userIds: string[] = [];
    const scores: Record<string, number> = {};

    for (let i = 0; i < rankedUsers.length; i += 2) {
      const userId = rankedUsers[i];
      const score = parseFloat(rankedUsers[i + 1]);
      userIds.push(userId);
      scores[userId] = score;
    }

    const users = await this.usersRepository
      .createQueryBuilder('user')
      .leftJoinAndSelect('user.university', 'university')
      .where('user.id IN (:...userIds)', { userIds })
      .getMany();

    const total = await this.redis.zcard(universityKey);

    const leaderboard = users.map((user) => ({
      rank: start + userIds.indexOf(user.id) + 1,
      user_id: user.id,
      username: user.username,
      display_name: user.display_name,
      avatar_url: user.avatar_url,
      rating: scores[user.id],
    }));

    return { data: leaderboard, total, page, limit };
  }

  async getUniversityRankings() {
    const universities = await this.universitiesRepository.find({
      where: { is_active: true, is_verified: true },
    });

    const rankings = await Promise.all(
      universities.map(async (university) => {
        // Get top 10 players average rating
        const top10Key = `leaderboard:university:${university.id}:chess`;
        const top10Players = await this.redis.zrevrange(top10Key, 0, 9, 'WITHSCORES');
        
        let top10AvgRating = 0;
        if (top10Players.length > 0) {
          let totalRating = 0;
          for (let i = 1; i < top10Players.length; i += 2) {
            totalRating += parseFloat(top10Players[i]);
          }
          top10AvgRating = totalRating / (top10Players.length / 2);
        }

        // Get active player count (players with at least 10 games)
        const activePlayers = await this.gameRatingsRepository
          .createQueryBuilder('gr')
          .innerJoin('gr.user', 'user')
          .where('gr.game_type = :gameType', { gameType: 'chess' })
          .andWhere('gr.games_played >= 10')
          .andWhere('user.university_id = :universityId', { universityId: university.id })
          .getCount();

        // Tournament wins (placeholder - would need tournament data)
        const tournamentWins = 0;

        // Win rate calculation
        const stats = await this.gameRatingsRepository
          .createQueryBuilder('gr')
          .innerJoin('gr.user', 'user')
          .select('SUM(gr.wins)', 'totalWins')
          .addSelect('SUM(gr.losses)', 'totalLosses')
          .addSelect('SUM(gr.draws)', 'totalDraws')
          .where('gr.game_type = :gameType', { gameType: 'chess' })
          .andWhere('user.university_id = :universityId', { universityId: university.id })
          .getRawOne();

        const totalGames = (parseInt(stats.totalWins) || 0) + (parseInt(stats.totalLosses) || 0) + (parseInt(stats.totalDraws) || 0);
        const winRate = totalGames > 0 ? (parseInt(stats.totalWins) || 0) / totalGames : 0;

        // Calculate university score
        const score = (top10AvgRating * 0.40) + (activePlayers * 0.20) + (tournamentWins * 50 * 0.25) + (winRate * 0.15);

        return {
          university_id: university.id,
          university: university,
          top10_avg_rating: top10AvgRating,
          active_player_count: activePlayers,
          tournament_wins: tournamentWins,
          win_rate: winRate,
          score,
        };
      }),
    );

    // Sort by score descending
    rankings.sort((a, b) => b.score - a.score);

    return rankings.map((ranking, index) => ({
      rank: index + 1,
      ...ranking,
    }));
  }

  async getNearbyPlayers(user_id: string, game_type: string) {
    const globalKey = `leaderboard:global:${game_type}`;
    
    // Get user's rank
    const userRank = await this.redis.zrevrank(globalKey, user_id);
    
    if (userRank === null) {
      return { data: [] };
    }

    // Get 5 ranks above and below
    const start = Math.max(0, userRank - 5);
    const end = userRank + 5;

    const rankedUsers = await this.redis.zrevrange(globalKey, start, end, 'WITHSCORES');
    
    if (rankedUsers.length === 0) {
      return { data: [] };
    }

    const userIds: string[] = [];
    const scores: Record<string, number> = {};

    for (let i = 0; i < rankedUsers.length; i += 2) {
      const userId = rankedUsers[i];
      const score = parseFloat(rankedUsers[i + 1]);
      userIds.push(userId);
      scores[userId] = score;
    }

    const users = await this.usersRepository
      .createQueryBuilder('user')
      .leftJoinAndSelect('user.university', 'university')
      .where('user.id IN (:...userIds)', { userIds })
      .getMany();

    const leaderboard = users.map((user) => ({
      rank: start + userIds.indexOf(user.id) + 1,
      user_id: user.id,
      username: user.username,
      display_name: user.display_name,
      avatar_url: user.avatar_url,
      university: user.university,
      rating: scores[user.id],
      is_current_user: user.id === user_id,
    }));

    return { data: leaderboard };
  }
}
