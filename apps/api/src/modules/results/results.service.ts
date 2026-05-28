import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ResultSubmission } from './result-submission.entity';
import { MatchDispute, DisputeStatus } from '../disputes/match-dispute.entity';
import { Match } from '../matches/match.entity';
import { MatchesService } from '../matches/matches.service';

@Injectable()
export class ResultsService {
  constructor(
    @InjectRepository(ResultSubmission)
    private resultSubmissionsRepository: Repository<ResultSubmission>,
    @InjectRepository(MatchDispute)
    private matchDisputesRepository: Repository<MatchDispute>,
    @InjectRepository(Match)
    private matchesRepository: Repository<Match>,
    private matchesService: MatchesService,
  ) {}

  async submitResult(
    match_id: string,
    user_id: string,
    winner_id: string,
    screenshot_url?: string,
  ) {
    // Validate user is a participant in the match
    const match = await this.matchesRepository.findOne({
      where: { id: match_id },
    });

    if (!match) {
      throw new NotFoundException('Match not found');
    }

    if (match.player_1_id !== user_id && match.player_2_id !== user_id) {
      throw new BadRequestException('You are not a participant in this match');
    }

    // Check if user already submitted
    const existingSubmission = await this.resultSubmissionsRepository.findOne({
      where: { match_id, submitted_by: user_id },
    });

    if (existingSubmission) {
      throw new BadRequestException('You have already submitted a result for this match');
    }

    // Save the submission
    const submission = this.resultSubmissionsRepository.create({
      match_id,
      submitted_by: user_id,
      claimed_winner_id: winner_id,
      screenshot_url,
    });

    await this.resultSubmissionsRepository.save(submission);

    // Get all submissions for this match
    const allSubmissions = await this.resultSubmissionsRepository.find({
      where: { match_id },
    });

    // If both players have submitted
    if (allSubmissions.length === 2) {
      const submission1 = allSubmissions[0];
      const submission2 = allSubmissions[1];

      // If results match
      if (submission1.claimed_winner_id === submission2.claimed_winner_id) {
        // Auto-confirm the result
        const winner_id = submission1.claimed_winner_id;
        const result = winner_id === match.player_1_id ? 'player1_win' : 'player2_win';
        
        await this.matchesService.saveMatchResult(match_id, result, winner_id);
        
        return {
          submission,
          status: 'confirmed',
          message: 'Both players submitted matching results. Match result confirmed.',
        };
      } else {
        // Results mismatch - create dispute
        const claimed_result1 = submission1.claimed_winner_id === match.player_1_id ? 'player1_win' : 'player2_win';
        const claimed_result2 = submission2.claimed_winner_id === match.player_1_id ? 'player1_win' : 'player2_win';

        // Create dispute for the first reporter
        await this.matchDisputesRepository.save({
          match_id,
          reporter_id: submission1.submitted_by,
          claimed_result: claimed_result1,
          screenshot_url: submission1.screenshot_url,
          status: DisputeStatus.PENDING,
        });

        // Create dispute for the second reporter
        await this.matchDisputesRepository.save({
          match_id,
          reporter_id: submission2.submitted_by,
          claimed_result: claimed_result2,
          screenshot_url: submission2.screenshot_url,
          status: DisputeStatus.PENDING,
        });

        // Update match status to disputed
        match.result = 'disputed';
        await this.matchesRepository.save(match);

        return {
          submission,
          status: 'disputed',
          message: 'Results mismatch. Dispute created and admin notified.',
        };
      }
    }

    return {
      submission,
      status: 'pending',
      message: 'Result submitted. Waiting for opponent to submit.',
    };
  }

  async getMatchSubmissions(match_id: string) {
    const submissions = await this.resultSubmissionsRepository.find({
      where: { match_id },
      relations: ['user'],
    });

    return submissions;
  }
}
