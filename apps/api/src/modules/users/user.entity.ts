import {
  Column, CreateDateColumn, Entity, Index, PrimaryGeneratedColumn, UpdateDateColumn, ManyToOne, JoinColumn,
} from 'typeorm';
import { University } from '../universities/university.entity';

@Entity('users')
export class User {
  @PrimaryGeneratedColumn('uuid') id!: string;
  @Index({ unique: true }) @Column({ length: 20 }) username!: string;
  @Column({ length: 50, nullable: true }) display_name?: string;
  @Index({ unique: true }) @Column({ length: 255 }) email!: string;
  @Column({ default: false }) email_verified!: boolean;
  @Column('text', { nullable: true }) password_hash?: string;
  @Index({ unique: true, where: '"google_id" IS NOT NULL' })
  @Column('text', { nullable: true }) google_id?: string;
  @Column({ length: 20, nullable: true }) phone?: string;
  @Column('text', { nullable: true }) avatar_url?: string;
  @Column('text', { nullable: true }) bio?: string;
  @Column('uuid') university_id!: string;
  @ManyToOne(() => University, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'university_id' })
  university!: University;
  @Column('uuid', { nullable: true }) faculty_id?: string;
  @Column('uuid', { nullable: true }) department_id?: string;
  @Column({ length: 10, nullable: true }) student_level?: string;
  @Column('text', { nullable: true }) refresh_token?: string;
  @Column({ length: 20, default: 'player' }) account_type!: string;
  @Column({ default: false }) is_verified_student!: boolean;
  @Column({ default: false }) is_banned!: boolean;
  @Column('text', { nullable: true }) ban_reason?: string;
  @CreateDateColumn({ type: 'timestamptz' }) created_at!: Date;
  @UpdateDateColumn({ type: 'timestamptz' }) updated_at!: Date;
  @Column({ type: 'timestamptz', nullable: true }) last_active?: Date;
}
