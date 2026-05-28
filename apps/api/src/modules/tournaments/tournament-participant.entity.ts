import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  PrimaryGeneratedColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { Tournament } from './tournament.entity';
import { User } from '../users/user.entity';

export enum ParticipantStatus {
  REGISTERED = 'registered',
  CHECKED_IN = 'checked_in',
  ELIMINATED = 'eliminated',
  WINNER = 'winner',
}

@Entity('tournament_participants')
@Index(['tournament_id', 'user_id'], { unique: true })
export class TournamentParticipant {
  @PrimaryGeneratedColumn('uuid') id!: string;
  @Column('uuid') tournament_id!: string;
  @ManyToOne(() => Tournament, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'tournament_id' })
  tournament!: Tournament;
  @Column('uuid') user_id!: string;
  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'user_id' })
  user!: User;
  @Column({ type: 'int', nullable: true }) seed?: number;
  @Column({ default: false }) checked_in!: boolean;
  @Column({
    type: 'enum',
    enum: ParticipantStatus,
    default: ParticipantStatus.REGISTERED,
  })
  status!: ParticipantStatus;
  @CreateDateColumn({ type: 'timestamptz' }) registered_at!: Date;
}
