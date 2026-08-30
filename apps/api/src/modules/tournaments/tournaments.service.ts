import { Injectable, NotFoundException, BadRequestException, ForbiddenException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Tournament, TournamentStatus, TournamentFormat, TournamentScope } from './tournament.entity';
import { TournamentParticipant, ParticipantStatus } from './tournament-participant.entity';
import { User } from '../users/user.entity';
import { GameRating } from '../game-ratings/game-rating.entity';

@Injectable()
export class TournamentsService {
  constructor(
    @InjectRepository(Tournament)
    private tournamentsRepository: Repository<Tournament>,
    @InjectRepository(TournamentParticipant)
    private participantsRepository: Repository<TournamentParticipant>,
    @InjectRepository(User)
    private usersRepository: Repository<User>,
    @InjectRepository(GameRating)
    private gameRatingsRepository: Repository<GameRating>,
  ) {}

  async create(dto: {
    name: string;
    description?: string;
    game_type: string;
    time_control?: string;
    format: TournamentFormat;
    scope: string;
    university_id?: string;
    max_players: number;
    min_players?: number;
    registration_opens_at?: Date;
    registration_closes_at?: Date;
    starts_at?: Date;
    ends_at?: Date;
    prize_description?: string;
    is_rated?: boolean;
    rules?: string;
  }, organizer_id: string) {
    const tournament = this.tournamentsRepository.create({
      ...dto,
      scope: dto.scope as TournamentScope,
      organizer_id,
      status: TournamentStatus.DRAFT,
    });
    return this.tournamentsRepository.save(tournament);
  }

  async register(tournament_id: string, user_id: string) {
    const tournament = await this.tournamentsRepository.findOne({
      where: { id: tournament_id },
    });

    if (!tournament) {
      throw new NotFoundException('Tournament not found');
    }

    if (tournament.status !== TournamentStatus.REGISTRATION_OPEN) {
      throw new BadRequestException('Registration is not open for this tournament');
    }

    // Check if user is already registered
    const existing = await this.participantsRepository.findOne({
      where: { tournament_id, user_id },
    });

    if (existing) {
      throw new BadRequestException('Already registered for this tournament');
    }

    // Check if tournament is full
    const participantCount = await this.participantsRepository.count({
      where: { tournament_id },
    });

    if (participantCount >= tournament.max_players) {
      throw new BadRequestException('Tournament is full');
    }

    const participant = this.participantsRepository.create({
      tournament_id,
      user_id,
      status: ParticipantStatus.REGISTERED,
    });

    return this.participantsRepository.save(participant);
  }

  async checkIn(tournament_id: string, user_id: string) {
    const tournament = await this.tournamentsRepository.findOne({
      where: { id: tournament_id },
    });

    if (!tournament) {
      throw new NotFoundException('Tournament not found');
    }

    if (tournament.status !== TournamentStatus.CHECK_IN) {
      throw new BadRequestException('Check-in is not open for this tournament');
    }

    const participant = await this.participantsRepository.findOne({
      where: { tournament_id, user_id },
    });

    if (!participant) {
      throw new NotFoundException('Not registered for this tournament');
    }

    participant.checked_in = true;
    participant.status = ParticipantStatus.CHECKED_IN;

    return this.participantsRepository.save(participant);
  }

  async generateBracket(tournament_id: string) {
    const tournament = await this.tournamentsRepository.findOne({
      where: { id: tournament_id },
    });

    if (!tournament) {
      throw new NotFoundException('Tournament not found');
    }

    if (tournament.format !== TournamentFormat.SINGLE_ELIM) {
      throw new BadRequestException('Bracket generation only supported for single elimination format');
    }

    const participants = await this.participantsRepository.find({
      where: { tournament_id, status: ParticipantStatus.CHECKED_IN },
      relations: ['user'],
    });

    if (participants.length < tournament.min_players) {
      throw new BadRequestException(
        `Not enough participants. Minimum: ${tournament.min_players}, Current: ${participants.length}`,
      );
    }

    // Get player ratings for seeding
    const userIds = participants.map((p) => p.user_id);
    const ratings = await this.gameRatingsRepository
      .createQueryBuilder('gr')
      .where('gr.user_id IN (:...userIds)', { userIds })
      .andWhere('gr.game_type = :gameType', { gameType: tournament.game_type })
      .getMany();

    const ratingMap = new Map(ratings.map((r) => [r.user_id, r.rating]));

    // Sort participants by rating (higher rating = lower seed)
    const sortedParticipants = [...participants].sort((a, b) => {
      const ratingA = ratingMap.get(a.user_id) || 1000;
      const ratingB = ratingMap.get(b.user_id) || 1000;
      return ratingB - ratingA;
    });

    // Assign seeds
    sortedParticipants.forEach((participant, index) => {
      participant.seed = index + 1;
    });

    await this.participantsRepository.save(sortedParticipants);

    // Generate single elimination bracket
    const bracket = this.generateSingleEliminationBracket(sortedParticipants);

    // Update tournament with bracket
    tournament.bracket = bracket;
    tournament.status = TournamentStatus.IN_PROGRESS;
    await this.tournamentsRepository.save(tournament);

    return bracket;
  }

  private generateSingleEliminationBracket(participants: TournamentParticipant[]) {
    const playerCount = participants.length;
    const rounds = Math.ceil(Math.log2(playerCount));
    const bracket: any = {
      rounds: [],
      participants: participants.map((p) => ({
        id: p.user_id,
        seed: p.seed,
        username: p.user.username,
      })),
    };

    let currentRoundParticipants = [...participants];
    for (let round = 0; round < rounds; round++) {
      const roundData: any = {
        roundNumber: round + 1,
        matches: [],
      };

      const matchCount = Math.ceil(currentRoundParticipants.length / 2);
      for (let i = 0; i < matchCount; i++) {
        const player1 = currentRoundParticipants[i * 2];
        const player2 = currentRoundParticipants[i * 2 + 1];

        roundData.matches.push({
          matchId: `${round}-${i}`,
          player1: player1 ? { id: player1.user_id, seed: player1.seed, username: player1.user.username } : null,
          player2: player2 ? { id: player2.user_id, seed: player2.seed, username: player2.user.username } : null,
          winner: null,
          nextMatchId: round < rounds - 1 ? `${round + 1}-${Math.floor(i / 2)}` : null,
        });
      }

      bracket.rounds.push(roundData);
      currentRoundParticipants = roundData.matches.map((m: any) => m.player1 || m.player2).filter((p: any) => p);
    }

    return bracket;
  }

  async reportResult(match_id: string, winner_id: string, tournament_id: string) {
    const tournament = await this.tournamentsRepository.findOne({
      where: { id: tournament_id },
    });

    if (!tournament) {
      throw new NotFoundException('Tournament not found');
    }

    if (!tournament.bracket) {
      throw new BadRequestException('Bracket not generated');
    }

    const bracket = tournament.bracket as any;
    let matchFound = false;

    // Find and update the match
    for (const round of bracket.rounds) {
      for (const match of round.matches) {
        if (match.matchId === match_id) {
          match.winner = winner_id;
          matchFound = true;

          // Advance winner to next match
          if (match.nextMatchId) {
            const nextRound = bracket.rounds.find((r: any) => r.roundNumber === round.roundNumber + 1);
            if (nextRound) {
              const nextMatch = nextRound.matches.find((m: any) => m.matchId === match.nextMatchId);
              if (nextMatch) {
                if (!nextMatch.player1) {
                  nextMatch.player1 = match.player1?.id === winner_id ? match.player1 : match.player2;
                } else {
                  nextMatch.player2 = match.player1?.id === winner_id ? match.player1 : match.player2;
                }
              }
            }
          }

          // Mark loser as eliminated
          const loserId = match.player1?.id === winner_id ? match.player2?.id : match.player1?.id;
          if (loserId) {
            await this.participantsRepository.update(
              { tournament_id, user_id: loserId },
              { status: ParticipantStatus.ELIMINATED },
            );
          }

          break;
        }
      }
      if (matchFound) break;
    }

    if (!matchFound) {
      throw new NotFoundException('Match not found in bracket');
    }

    // Check if tournament is complete (final match has winner)
    const finalRound = bracket.rounds[bracket.rounds.length - 1];
    if (finalRound.matches[0].winner) {
      tournament.status = TournamentStatus.COMPLETED;
      await this.participantsRepository.update(
        { tournament_id, user_id: finalRound.matches[0].winner },
        { status: ParticipantStatus.WINNER },
      );
    }

    await this.tournamentsRepository.save(tournament);

    return bracket;
  }

  async list(filters: {
    status?: TournamentStatus;
    game_type?: string;
    scope?: string;
    university_id?: string;
  }) {
    try {
      const query = this.tournamentsRepository.createQueryBuilder('t');

      if (filters.status) {
        query.andWhere('t.status = :status', { status: filters.status });
      }

      if (filters.game_type) {
        query.andWhere('t.game_type = :game_type', { game_type: filters.game_type });
      }

      if (filters.scope) {
        query.andWhere('t.scope = :scope', { scope: filters.scope });
      }

      if (filters.university_id) {
        query.andWhere('t.university_id = :university_id', { university_id: filters.university_id });
      }

      query.leftJoinAndSelect('t.organizer', 'organizer');
      query.leftJoinAndSelect('t.university', 'university');
      query.orderBy('t.created_at', 'DESC');

      return await query.getMany();
    } catch (error) {
      return [];
    }
  }

  async getById(id: string) {
    const tournament = await this.tournamentsRepository.findOne({
      where: { id },
      relations: ['organizer', 'university'],
    });

    if (!tournament) {
      throw new NotFoundException('Tournament not found');
    }

    const participants = await this.participantsRepository.find({
      where: { tournament_id: id },
      relations: ['user'],
      order: { seed: 'ASC' },
    });

    return {
      ...tournament,
      participants,
    };
  }
}
