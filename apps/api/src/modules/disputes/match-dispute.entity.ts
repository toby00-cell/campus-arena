import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  PrimaryGeneratedColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { User } from '../users/user.entity';

export enum DisputeStatus {
  PENDING = 'pending',
  RESOLVED = 'resolved',
  DISMISSED = 'dismissed',
}

@Entity('match_disputes')
export class MatchDispute {
  @PrimaryGeneratedColumn('uuid') id!: string;
  @Column('uuid') match_id!: string;
  @Column('uuid') reporter_id!: string;
  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'reporter_id' })
  reporter!: User;
  @Column({ length: 20 })
  claimed_result!: 'player1_win' | 'player2_win';
  @Column('text', { nullable: true }) screenshot_url?: string;
  @Column({
    type: 'enum',
    enum: DisputeStatus,
    default: DisputeStatus.PENDING,
  })
  status!: DisputeStatus;
  @Column('text', { nullable: true }) admin_note?: string;
  @CreateDateColumn({ type: 'timestamptz' }) created_at!: Date;
  @Column({ type: 'timestamptz', nullable: true }) resolved_at?: Date;
}
