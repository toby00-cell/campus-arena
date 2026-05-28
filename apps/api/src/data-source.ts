import 'reflect-metadata';
import { DataSource, DataSourceOptions } from 'typeorm';
import { User } from './modules/users/user.entity';
import { University } from './modules/universities/university.entity';
import { GameRating } from './modules/game-ratings/game-rating.entity';
import { Match } from './modules/matches/match.entity';
import { Tournament } from './modules/tournaments/tournament.entity';
import { TournamentParticipant } from './modules/tournaments/tournament-participant.entity';

export const dataSourceOptions: DataSourceOptions = {
  type: 'postgres',
  url: process.env.DATABASE_URL ?? 'postgres://campusarena:campusarena@localhost:5432/campusarena',
  entities: [User, University, GameRating, Match, Tournament, TournamentParticipant],
  migrations: [__dirname + '/migrations/*.{ts,js}'],
  synchronize: true,
  logging: ['error', 'warn'],
};

export default new DataSource(dataSourceOptions);
