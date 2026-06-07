import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Match } from '../matches/match.entity';
import { Chess } from 'chess.js';

interface AnalysisResult {
  accuracy_white: number;
  accuracy_black: number;
  blunders: number;
  mistakes: number;
  good_moves: number;
  best_moves: number;
}

@Injectable()
export class ChessAnalysisService {
  constructor(
    @InjectRepository(Match) private readonly matchRepo: Repository<Match>,
  ) {}

  async analyzeGame(matchId: string): Promise<AnalysisResult> {
    const match = await this.matchRepo.findOne({ where: { id: matchId } });
    if (!match || match.game_type !== 'chess' || !match.pgn) {
      throw new Error('Match not found or not a chess game');
    }

    if (!match.pgn || match.pgn.trim() === '') {
      throw new Error('Invalid PGN');
    }

    const chess = new Chess();
    chess.loadPgn(match.pgn);

    const moveLog = match.move_log as Array<{
      from: string;
      to: string;
      san: string;
      flags: string;
      move_time_ms: number;
      timestamp: Date;
    }>;

    let blunders = 0;
    let mistakes = 0;
    let goodMoves = 0;
    let bestMoves = 0;
    let totalMoves = 0;
    let whiteMoves = 0;
    let blackMoves = 0;
    let whiteGoodMoves = 0;
    let blackGoodMoves = 0;
    let whiteTotalMoves = 0;
    let blackTotalMoves = 0;

    chess.reset();

    for (const move of moveLog) {
      const isWhite = chess.turn() === 'w';
      const moveResult = chess.move({ from: move.from, to: move.to });
      
      if (moveResult) {
        totalMoves++;
        
        if (isWhite) {
          whiteTotalMoves++;
        } else {
          blackTotalMoves++;
        }

        const evalChange = this.evaluateMove(chess, move.from, move.to);
        
        if (evalChange > 200) {
          blunders++;
        } else if (evalChange > 100) {
          mistakes++;
        } else if (evalChange < -50) {
          bestMoves++;
        } else if (evalChange < 0) {
          goodMoves++;
          if (isWhite) {
            whiteGoodMoves++;
          } else {
            blackGoodMoves++;
          }
        }
      }
    }

    const accuracyWhite = whiteTotalMoves > 0 
      ? Math.round((whiteGoodMoves / whiteTotalMoves) * 100) 
      : 0;
    const accuracyBlack = blackTotalMoves > 0 
      ? Math.round((blackGoodMoves / blackTotalMoves) * 100) 
      : 0;

    const analysis: AnalysisResult = {
      accuracy_white: accuracyWhite,
      accuracy_black: accuracyBlack,
      blunders,
      mistakes,
      good_moves: goodMoves,
      best_moves: bestMoves,
    };

    match.analysis_json = analysis;
    await this.matchRepo.save(match);

    return analysis;
  }

  private evaluateMove(chess: Chess, from: string, to: string): number {
    const beforeFen = chess.fen();

    const piece = chess.get(from as import('chess.js').Square);
    if (!piece) return 0;

    const pieceValues: Record<string, number> = {
      p: 100,
      n: 320,
      b: 330,
      r: 500,
      q: 900,
      k: 20000,
    };

    const toPiece = chess.get(to as import('chess.js').Square);
    const captureValue = toPiece ? pieceValues[toPiece.type] : 0;

    const moveResult = chess.move({ from, to });
    if (!moveResult) return 0;

    const afterFen = chess.fen();
    chess.undo();

    let evalChange = captureValue;

    if (moveResult.flags.includes('p')) {
      evalChange += pieceValues['q'] - pieceValues['p'];
    }

    if (chess.isCheck()) {
      evalChange += 50;
    }

    if (chess.isCheckmate()) {
      evalChange += 10000;
    }

    return evalChange;
  }
}
