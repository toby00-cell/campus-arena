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
import { University } from '../universities/university.entity';

export enum TournamentFormat {
  SINGLE_ELIM = 'single_elim',
  DOUBLE_ELIM = 'double_elim',
  SWISS = 'swiss',
  ROUND_ROBIN = 'round_robin',
}

export enum TournamentScope {
  CAMPUS = 'campus',
  INTER_UNIVERSITY = 'inter_university',
  NATIONAL = 'national',
}

export enum TournamentStatus {
  DRAFT = 'draft',
  PUBLISHED = 'published',
  REGISTRATION_OPEN = 'registration_open',
  REGISTRATION_CLOSED = 'registration_closed',
  CHECK_IN = 'check_in',
  IN_PROGRESS = 'in_progress',
  COMPLETED = 'completed',
  ARCHIVED = 'archived',
}

@Entity('tournaments')
export class Tournament {
  @PrimaryGeneratedColumn('uuid') id!: string;
  @Column({ length: 200 }) name!: string;
  @Column('text', { nullable: true }) description?: string;
  @Column({ length: 30 }) game_type!: string;
  @Column({ length: 20, nullable: true }) time_control?: string;
  @Column({
    type: 'enum',
    enum: TournamentFormat,
    default: TournamentFormat.SINGLE_ELIM,
  })
  format!: TournamentFormat;
  @Column({
    type: 'enum',
    enum: TournamentScope,
    default: TournamentScope.CAMPUS,
  })
  scope!: TournamentScope;
  @Column('uuid', { nullable: true }) university_id?: string;
  @ManyToOne(() => University, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'university_id' })
  university?: University;
  @Column('uuid') organizer_id!: string;
  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'organizer_id' })
  organizer!: User;
  @Column({ type: 'int', default: 32 }) max_players!: number;
  @Column({ type: 'int', default: 4 }) min_players!: number;
  @Column({ type: 'timestamptz', nullable: true }) registration_opens_at?: Date;
  @Column({ type: 'timestamptz', nullable: true }) registration_closes_at?: Date;
  @Column({ type: 'timestamptz', nullable: true }) starts_at?: Date;
  @Column({ type: 'timestamptz', nullable: true }) ends_at?: Date;
  @Column({
    type: 'enum',
    enum: TournamentStatus,
    default: TournamentStatus.DRAFT,
  })
  status!: TournamentStatus;
  @Column('text', { nullable: true }) prize_description?: string;
  @Column({ default: true }) is_rated!: boolean;
  @Column('text', { nullable: true }) rules?: string;
  @Column('jsonb', { nullable: true }) bracket?: unknown;
  @Column({ length: 30, nullable: true }) external_game_platform?: 'cod_mobile' | 'free_fire' | 'pubg_mobile' | 'ea_fc' | 'efootball';
  @Column({ default: false }) result_proof_required!: boolean;
  @CreateDateColumn({ type: 'timestamptz' }) created_at!: Date;
}
