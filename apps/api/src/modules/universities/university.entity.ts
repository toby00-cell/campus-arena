import { Column, CreateDateColumn, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity('universities')
export class University {
  @PrimaryGeneratedColumn('uuid') id!: string;
  @Column({ length: 200 }) name!: string;
  @Column({ length: 30, nullable: true }) short_name?: string;
  @Column({ length: 10, nullable: true }) abbreviation?: string;
  @Column({ length: 20, nullable: true }) type?: string;
  @Column({ length: 100, nullable: true }) city?: string;
  @Column({ length: 50, nullable: true }) state?: string;
  @Column({ length: 255, nullable: true }) website?: string;
  @Column('text', { array: true, nullable: true }) email_domains?: string[];
  @Column('text', { nullable: true }) logo_url?: string;
  @Column({ length: 7, nullable: true }) banner_color?: string;
  @Column({ length: 7, nullable: true }) accent_color?: string;
  @Column({ default: false }) is_verified!: boolean;
  @Column({ default: true }) is_active!: boolean;
  @CreateDateColumn({ type: 'timestamptz' }) created_at!: Date;
}
