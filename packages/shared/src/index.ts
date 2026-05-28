export type GameType = 'chess' | 'whot' | 'ludo' | 'scrabble' | 'draughts';
export type MatchResult = 'player1_win' | 'player2_win' | 'draw' | 'forfeit' | 'timeout' | 'abort';

export interface PublicUser {
  id: string;
  username: string;
  display_name?: string;
  avatar_url?: string;
  university_id?: string;
}

export interface LeaderboardRow {
  user_id: string;
  username: string;
  rating: number;
  games_played: number;
  rank: number;
}
