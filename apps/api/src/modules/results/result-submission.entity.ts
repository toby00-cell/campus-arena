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

@Entity('result_submissions')
export class ResultSubmission {
  @PrimaryGeneratedColumn('uuid') id!: string;
  @Column('uuid') match_id!: string;
  @Column('uuid') submitted_by!: string;
  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'submitted_by' })
  user!: User;
  @Column('uuid') claimed_winner_id!: string;
  @Column('text', { nullable: true }) screenshot_url?: string;
  @CreateDateColumn({ type: 'timestamptz' }) submitted_at!: Date;
}
