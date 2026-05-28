import { Column, Entity, Index, PrimaryGeneratedColumn, ManyToOne, JoinColumn } from 'typeorm';
import { User } from '../users/user.entity';

@Entity('game_ratings')
@Index(['user_id', 'game_type'], { unique: true })
export class GameRating {
  @PrimaryGeneratedColumn('uuid') id!: string;
  @Column('uuid') user_id!: string;
  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'user_id' })
  user!: User;
  @Column({ length: 30 }) game_type!: string;
  @Column({ type: 'int', default: 1000 }) rating!: number;
  @Column({ type: 'float', default: 350 }) rating_deviation!: number;
  @Column({ type: 'float', default: 0.06 }) volatility!: number;
  @Column({ type: 'int', default: 1000 }) peak_rating!: number;
  @Column({ type: 'int', default: 0 }) games_played!: number;
  @Column({ type: 'int', default: 0 }) wins!: number;
  @Column({ type: 'int', default: 0 }) losses!: number;
  @Column({ type: 'int', default: 0 }) draws!: number;
  @Column({ default: true }) is_provisional!: boolean;
  @Column({ type: 'timestamptz', nullable: true }) last_game_at?: Date;
}
