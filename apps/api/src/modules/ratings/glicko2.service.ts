import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Match } from '../matches/match.entity';
import { GameRating } from '../game-ratings/game-rating.entity';
import { LeaderboardService } from '../leaderboard/leaderboard.service';

interface RatingResult {
  newRating: number;
  newDeviation: number;
  newVolatility: number;
}

interface PlayerRating {
  rating: number;
  rating_deviation: number;
  volatility: number;
  games_played: number;
  is_provisional: boolean;
  peak_rating: number;
  wins: number;
  losses: number;
  draws: number;
}

@Injectable()
export class Glicko2Service {
  private readonly TAU = 0.5; // System constant that constrains volatility changes
  private readonly EPSILON = 0.000001; // Convergence tolerance
  private readonly PROVISIONAL_GAMES = 20;

  constructor(
    @InjectRepository(Match)
    private matchesRepository: Repository<Match>,
    @InjectRepository(GameRating)
    private gameRatingsRepository: Repository<GameRating>,
    private leaderboardService: LeaderboardService,
  ) {}

  async calculateNewRatings(
    player: PlayerRating,
    opponent: PlayerRating,
    result: number, // 1 = win, 0 = loss, 0.5 = draw
  ): Promise<RatingResult> {
    const { rating: r, rating_deviation: RD, volatility: sigma } = player;
    const { rating: rj, rating_deviation: RDj } = opponent;

    // Step 1: Compute g(RDj)
    const g = this.computeG(RDj);

    // Step 2: Compute E(r, rj, RDj)
    const E = this.computeE(r, rj, g);

    // Step 3: Compute v (variance)
    const v = this.computeV(g, E);

    // Step 4: Compute delta (improvement/slope)
    const delta = this.computeDelta(result, g, E, v);

    // Step 5: Compute new volatility sigma'
    const newVolatility = this.computeNewVolatility(v, delta, sigma);

    // Step 6: Compute new deviation RD'
    const newDeviation = this.computeNewDeviation(v, newVolatility);

    // Step 7: Compute new rating r'
    const newRating = this.computeNewRating(r, newDeviation, g, E, result);

    return {
      newRating: Math.round(newRating),
      newDeviation: Math.round(newDeviation),
      newVolatility: parseFloat(newVolatility.toFixed(6)),
    };
  }

  async processMatchResult(match_id: string) {
    // Step 1: Load the match from DB
    const match = await this.matchesRepository.findOne({
      where: { id: match_id },
    });

    if (!match || !match.is_rated || !match.result || !match.player_1_id || !match.player_2_id) {
      throw new Error('Match not found, not rated, or missing required fields');
    }

    const gameType = match.game_type;

    // Step 2: Get both players' current game_ratings rows
    let player1Rating = await this.gameRatingsRepository.findOne({
      where: { user_id: match.player_1_id, game_type: gameType },
    });

    let player2Rating = await this.gameRatingsRepository.findOne({
      where: { user_id: match.player_2_id, game_type: gameType },
    });

    // Initialize ratings if they don't exist
    if (!player1Rating) {
      player1Rating = this.gameRatingsRepository.create({
        user_id: match.player_1_id,
        game_type: gameType,
        rating: 1000,
        rating_deviation: 350,
        volatility: 0.06,
        peak_rating: 1000,
        games_played: 0,
        wins: 0,
        losses: 0,
        draws: 0,
        is_provisional: true,
      });
    }

    if (!player2Rating) {
      player2Rating = this.gameRatingsRepository.create({
        user_id: match.player_2_id,
        game_type: gameType,
        rating: 1000,
        rating_deviation: 350,
        volatility: 0.06,
        peak_rating: 1000,
        games_played: 0,
        wins: 0,
        losses: 0,
        draws: 0,
        is_provisional: true,
      });
    }

    // Determine result for each player
    let player1Result: number;
    let player2Result: number;

    if (match.result === 'player1_win' || match.winner_id === match.player_1_id) {
      player1Result = 1;
      player2Result = 0;
    } else if (match.result === 'player2_win' || match.winner_id === match.player_2_id) {
      player1Result = 0;
      player2Result = 1;
    } else if (match.result === 'draw') {
      player1Result = 0.5;
      player2Result = 0.5;
    } else {
      throw new Error(`Invalid match result: ${match.result}`);
    }

    // Store old ratings for change calculation
    const player1OldRating = player1Rating.rating;
    const player2OldRating = player2Rating.rating;

    // Step 3: Calculate new ratings for both
    const player1New = await this.calculateNewRatings(
      {
        rating: player1Rating.rating,
        rating_deviation: player1Rating.rating_deviation,
        volatility: player1Rating.volatility,
        games_played: player1Rating.games_played,
        is_provisional: player1Rating.is_provisional,
        peak_rating: player1Rating.peak_rating,
        wins: player1Rating.wins,
        losses: player1Rating.losses,
        draws: player1Rating.draws,
      },
      {
        rating: player2Rating.rating,
        rating_deviation: player2Rating.rating_deviation,
        volatility: player2Rating.volatility,
        games_played: player2Rating.games_played,
        is_provisional: player2Rating.is_provisional,
        peak_rating: player2Rating.peak_rating,
        wins: player2Rating.wins,
        losses: player2Rating.losses,
        draws: player2Rating.draws,
      },
      player1Result,
    );

    const player2New = await this.calculateNewRatings(
      {
        rating: player2Rating.rating,
        rating_deviation: player2Rating.rating_deviation,
        volatility: player2Rating.volatility,
        games_played: player2Rating.games_played,
        is_provisional: player2Rating.is_provisional,
        peak_rating: player2Rating.peak_rating,
        wins: player2Rating.wins,
        losses: player2Rating.losses,
        draws: player2Rating.draws,
      },
      {
        rating: player1Rating.rating,
        rating_deviation: player1Rating.rating_deviation,
        volatility: player1Rating.volatility,
        games_played: player1Rating.games_played,
        is_provisional: player1Rating.is_provisional,
        peak_rating: player1Rating.peak_rating,
        wins: player1Rating.wins,
        losses: player1Rating.losses,
        draws: player1Rating.draws,
      },
      player2Result,
    );

    // Step 4: Update game_ratings table for player 1
    player1Rating.rating = player1New.newRating;
    player1Rating.rating_deviation = player1New.newDeviation;
    player1Rating.volatility = player1New.newVolatility;
    player1Rating.peak_rating = Math.max(player1Rating.peak_rating, player1New.newRating);
    player1Rating.games_played += 1;
    player1Rating.is_provisional = player1Rating.games_played < this.PROVISIONAL_GAMES;
    player1Rating.last_game_at = new Date();

    if (player1Result === 1) {
      player1Rating.wins += 1;
    } else if (player1Result === 0) {
      player1Rating.losses += 1;
    } else {
      player1Rating.draws += 1;
    }

    await this.gameRatingsRepository.save(player1Rating);

    // Update game_ratings table for player 2
    player2Rating.rating = player2New.newRating;
    player2Rating.rating_deviation = player2New.newDeviation;
    player2Rating.volatility = player2New.newVolatility;
    player2Rating.peak_rating = Math.max(player2Rating.peak_rating, player2New.newRating);
    player2Rating.games_played += 1;
    player2Rating.is_provisional = player2Rating.games_played < this.PROVISIONAL_GAMES;
    player2Rating.last_game_at = new Date();

    if (player2Result === 1) {
      player2Rating.wins += 1;
    } else if (player2Result === 0) {
      player2Rating.losses += 1;
    } else {
      player2Rating.draws += 1;
    }

    await this.gameRatingsRepository.save(player2Rating);

    // Step 5: Update match with rating changes
    match.player_1_rating_before = player1OldRating;
    match.player_1_rating_after = player1New.newRating;
    match.player_2_rating_before = player2OldRating;
    match.player_2_rating_after = player2New.newRating;
    await this.matchesRepository.save(match);

    // Step 6: Call LeaderboardService.updatePlayerRating() for both players
    await this.leaderboardService.updatePlayerRating(
      match.player_1_id,
      gameType,
      player1New.newRating,
    );
    await this.leaderboardService.updatePlayerRating(
      match.player_2_id,
      gameType,
      player2New.newRating,
    );

    // Step 7: Return rating changes
    return {
      player1RatingChange: player1New.newRating - player1OldRating,
      player2RatingChange: player2New.newRating - player2OldRating,
      player1NewRating: player1New.newRating,
      player2NewRating: player2New.newRating,
    };
  }

  // Glicko-2 helper functions

  private computeG(RD: number): number {
    const pi = Math.PI;
    return 1 / Math.sqrt(1 + (3 * (RD ** 2)) / (pi ** 2));
  }

  private computeE(r: number, rj: number, g: number): number {
    return 1 / (1 + Math.exp(-g * (r - rj)));
  }

  private computeV(g: number, E: number): number {
    return 1 / ((g ** 2) * E * (1 - E));
  }

  private computeDelta(result: number, g: number, E: number, v: number): number {
    return (v * g * (result - E));
  }

  private computeNewVolatility(v: number, delta: number, sigma: number): number {
    const a = Math.log(sigma ** 2);
    
    // Define the function f(x)
    const f = (x: number): number => {
      const expX = Math.exp(x);
      const d1 = (expX * (delta ** 2 - v - expX)) / (2 * ((v + expX) ** 2));
      const d2 = (x - a) / (this.TAU ** 2);
      return d1 - d2;
    };

    // Use binary search to find the root
    let A = a;
    let B: number;
    
    if (delta ** 2 > v + sigma ** 2) {
      B = Math.log(delta ** 2 - v);
    } else {
      let k = 1;
      while (f(a - k * this.TAU) < 0) {
        k++;
      }
      B = a - k * this.TAU;
    }

    let fa = f(A);
    let fb = f(B);

    while (Math.abs(B - A) > this.EPSILON) {
      const C = A + (A - B) * fa / (fb - fa);
      const fc = f(C);

      if (fc * fb > 0) {
        B = C;
        fb = fc;
      } else {
        A = C;
        fa = fc;
      }
    }

    return Math.exp(A / 2);
  }

  private computeNewDeviation(v: number, newVolatility: number): number {
    return Math.sqrt(v + newVolatility ** 2);
  }

  private computeNewRating(r: number, newDeviation: number, g: number, E: number, result: number): number {
    return r + ((newDeviation ** 2) * g * (result - E));
  }
}
