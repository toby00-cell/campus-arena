import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from './user.entity';

@Injectable()
export class UsersService {
  constructor(@InjectRepository(User) private readonly repo: Repository<User>) {}
  findById(id: string) {
    return this.repo.findOne({
      where: { id },
      select: {
        id: true,
        username: true,
        display_name: true,
        email: true,
        university_id: true,
        student_level: true,
        account_type: true,
        avatar_url: true,
        bio: true,
        created_at: true,
        updated_at: true,
        last_active: true,
      },
    });
  }
  findByEmail(email: string) { return this.repo.findOne({ where: { email } }); }
  findByUsername(username: string) { return this.repo.findOne({ where: { username } }); }
  create(data: Partial<User>) { return this.repo.save(this.repo.create(data)); }
  
  async getPublicProfile(username: string) {
    const user = await this.repo.findOne({ where: { username } });
    if (!user) {
      throw new NotFoundException('User not found');
    }
    
    // Mock data for game ratings, recent matches, and achievements
    // In production, these would be fetched from their respective repositories
    return {
      user,
      game_ratings: [],
      recent_matches: [],
      achievements: [],
    };
  }
}
