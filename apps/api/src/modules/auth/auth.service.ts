import { Injectable, UnauthorizedException, ConflictException, NotFoundException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { User } from '../users/user.entity';
import { University } from '../universities/university.entity';
import { UsersService } from '../users/users.service';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User)
    private usersRepository: Repository<User>,
    @InjectRepository(University)
    private universitiesRepository: Repository<University>,
    private jwtService: JwtService,
    private usersService: UsersService,
  ) {}

  async register(registerDto: {
    email: string;
    username: string;
    password: string;
    university_id: string;
    student_level?: string;
  }) {
    const { email, username, password, university_id, student_level } = registerDto;

    // Check if university exists
    const university = await this.universitiesRepository.findOne({
      where: { id: university_id },
    });
    if (!university) {
      throw new NotFoundException('University not found');
    }

    // Check for duplicate email
    const existingEmail = await this.usersService.findByEmail(email);
    if (existingEmail) {
      throw new ConflictException('Email already registered');
    }

    // Check for duplicate username
    const existingUsername = await this.usersService.findByUsername(username);
    if (existingUsername) {
      throw new ConflictException('Username already taken');
    }

    // Hash password with bcrypt cost 12
    const password_hash = await bcrypt.hash(password, 12);

    // Create user with hashed password
    const user = this.usersRepository.create({
      email,
      username,
      password_hash,
      university_id,
      student_level,
    });

    await this.usersRepository.save(user);

    // Generate tokens
    const tokens = await this.generateTokens(user);

    // Save refresh token
    user.refresh_token = tokens.refresh_token;
    await this.usersRepository.save(user);

    return {
      access_token: tokens.access_token,
      refresh_token: tokens.refresh_token,
      user: this.sanitizeUser(user),
    };
  }

  async validateUser(email: string, password: string) {
    const user = await this.usersService.findByEmail(email);
    if (!user || !user.password_hash) throw new UnauthorizedException('Invalid email or password');

    // Must compare against password_hash column
    const isValid = await bcrypt.compare(password, user.password_hash);
    if (!isValid) throw new UnauthorizedException('Invalid email or password');

    return user;
  }

  async login(loginDto: { email: string; password: string }) {
    const { email, password } = loginDto;

    // Find user by email (includes password_hash)
    const user = await this.usersService.findByEmail(email);

    if (!user || !user.password_hash) {
      throw new UnauthorizedException('Invalid email or password');
    }

    // Verify password
    const isPasswordValid = await bcrypt.compare(password, user.password_hash);
    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid email or password');
    }

    // Load university relation
    const userWithRelations = await this.usersRepository.findOne({
      where: { id: user.id },
      relations: ['university'],
    });

    // Generate tokens
    const tokens = await this.generateTokens(userWithRelations || user);

    // Save refresh token
    user.refresh_token = tokens.refresh_token;
    await this.usersRepository.save(user);

    return {
      access_token: tokens.access_token,
      refresh_token: tokens.refresh_token,
      user: this.sanitizeUser(userWithRelations || user),
    };
  }

  async refresh(refreshDto: { refresh_token: string }) {
    const { refresh_token } = refreshDto;

    try {
      // Verify refresh token
      const payload = this.jwtService.verify(refresh_token, {
        secret: process.env.JWT_SECRET,
      });

      // Find user
      const user = await this.usersRepository.findOne({
        where: { id: payload.sub },
        relations: ['university'],
      });

      if (!user || user.refresh_token !== refresh_token) {
        throw new UnauthorizedException('Invalid refresh token');
      }

      // Generate new tokens
      const tokens = await this.generateTokens(user);

      // Update refresh token
      user.refresh_token = tokens.refresh_token;
      await this.usersRepository.save(user);

      return {
        access_token: tokens.access_token,
        refresh_token: tokens.refresh_token,
      };
    } catch (error) {
      throw new UnauthorizedException('Invalid refresh token');
    }
  }

  async getMe(userId: string) {
    const user = await this.usersService.findById(userId);
    if (!user) throw new NotFoundException('User not found');
    const { password_hash, refresh_token, ...safeUser } = user as any;
    return safeUser;
  }

  private async generateTokens(user: User) {
    const payload = {
      sub: user.id,
      email: user.email,
      username: user.username,
    };

    const access_token = this.jwtService.sign(payload, {
      secret: process.env.JWT_SECRET,
      expiresIn: '15m',
    });

    const refresh_token = this.jwtService.sign(payload, {
      secret: process.env.JWT_SECRET,
      expiresIn: '30d',
    });

    return { access_token, refresh_token };
  }

  private sanitizeUser(user: User) {
    const { password_hash, refresh_token, ...sanitized } = user;
    return sanitized;
  }
}
