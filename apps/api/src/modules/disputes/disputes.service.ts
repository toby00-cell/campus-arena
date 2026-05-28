import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { MatchDispute, DisputeStatus } from './match-dispute.entity';
import { Match } from '../matches/match.entity';
import { MatchesService } from '../matches/matches.service';

@Injectable()
export class DisputesService {
  constructor(
    @InjectRepository(MatchDispute)
    private matchDisputesRepository: Repository<MatchDispute>,
    @InjectRepository(Match)
    private matchesRepository: Repository<Match>,
    private matchesService: MatchesService,
  ) {}

  async list(status?: DisputeStatus) {
    const query = this.matchDisputesRepository
      .createQueryBuilder('d')
      .leftJoinAndSelect('d.reporter', 'reporter')
      .leftJoinAndSelect('d.match', 'match')
      .orderBy('d.created_at', 'DESC');

    if (status) {
      query.andWhere('d.status = :status', { status });
    }

    return query.getMany();
  }

  async resolve(dispute_id: string, winner_id: string, admin_note: string) {
    const dispute = await this.matchDisputesRepository.findOne({
      where: { id: dispute_id },
      relations: ['reporter'],
    });

    if (!dispute) {
      throw new NotFoundException('Dispute not found');
    }

    if (dispute.status !== DisputeStatus.PENDING) {
      throw new BadRequestException('Dispute has already been resolved or dismissed');
    }

    // Get the match
    const match = await this.matchesRepository.findOne({
      where: { id: dispute.match_id },
    });

    if (!match) {
      throw new NotFoundException('Match not found');
    }

    // Finalize the match with admin's decision
    const result = winner_id === match.player_1_id ? 'player1_win' : 'player2_win';
    await this.matchesService.saveMatchResult(match.id, result, winner_id);

    // Update the dispute
    dispute.status = DisputeStatus.RESOLVED;
    dispute.admin_note = admin_note;
    dispute.resolved_at = new Date();
    await this.matchDisputesRepository.save(dispute);

    // Check if reporter lost the dispute (3+ disputes lost = ban)
    const reporterLostDisputes = await this.matchDisputesRepository.count({
      where: {
        reporter_id: dispute.reporter_id,
        status: DisputeStatus.DISMISSED,
      },
    });

    // If reporter has 3+ dismissed disputes, they could be banned
    // This is a placeholder - actual ban logic would be implemented separately
    if (reporterLostDisputes >= 3) {
      // Log or flag the user for review
      console.log(`User ${dispute.reporter_id} has ${reporterLostDisputes} dismissed disputes - flag for review`);
    }

    return {
      dispute,
      match,
      message: 'Dispute resolved and match finalized.',
    };
  }
}
