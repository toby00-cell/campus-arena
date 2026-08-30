import { Column, CreateDateColumn, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity('matches')
export class Match {
  @PrimaryGeneratedColumn('uuid') id!: string;
  @Column({ length: 30 }) game_type!: string;
  @Column({ length: 20, nullable: true }) time_control?: string;
  @Column({ length: 20, nullable: true }) status?: string;
  @Column('uuid', { nullable: true }) player_1_id?: string;
  @Column('uuid', { nullable: true }) player_2_id?: string;
  @Column({ length: 20, nullable: true }) result?: string;
  @Column('uuid', { nullable: true }) winner_id?: string;
  @Column('jsonb', { nullable: true }) move_log?: unknown;
  @Column('text', { nullable: true }) pgn?: string;
  @Column('text', { nullable: true }) fen?: string;
  @Column('jsonb', { nullable: true }) analysis_json?: unknown;
  @Column('int', { nullable: true }) player_1_rating_before?: number;
  @Column('int', { nullable: true }) player_1_rating_after?: number;
  @Column('int', { nullable: true }) player_2_rating_before?: number;
  @Column('int', { nullable: true }) player_2_rating_after?: number;
  @Column({ default: true }) is_rated!: boolean;
  @Column('uuid', { nullable: true }) tournament_id?: string;
  @Column('float', { nullable: true }) anti_cheat_score_p1?: number;
  @Column('float', { nullable: true }) anti_cheat_score_p2?: number;
  @Column({ type: 'timestamptz', nullable: true }) started_at?: Date;
  @Column({ type: 'timestamptz', nullable: true }) ended_at?: Date;
  @Column('int', { nullable: true }) duration_seconds?: number;
  @CreateDateColumn({ type: 'timestamptz' }) created_at!: Date;
}
