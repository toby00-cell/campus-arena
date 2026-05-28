import { MigrationInterface, QueryRunner } from 'typeorm';

export class InitCoreTables1716000000000 implements MigrationInterface {
  name = 'InitCoreTables1716000000000';

  public async up(q: QueryRunner): Promise<void> {
    await q.query(`CREATE EXTENSION IF NOT EXISTS "pgcrypto"`);

    await q.query(`
      CREATE TABLE universities (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        name VARCHAR(200) NOT NULL,
        short_name VARCHAR(30),
        abbreviation VARCHAR(10),
        type VARCHAR(20),
        city VARCHAR(100),
        state VARCHAR(50),
        website VARCHAR(255),
        email_domains TEXT[],
        logo_url TEXT,
        banner_color VARCHAR(7),
        accent_color VARCHAR(7),
        is_verified BOOLEAN DEFAULT FALSE,
        is_active BOOLEAN DEFAULT TRUE,
        created_at TIMESTAMPTZ DEFAULT NOW()
      )
    `);

    await q.query(`
      CREATE TABLE users (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        username VARCHAR(20) UNIQUE NOT NULL,
        display_name VARCHAR(50),
        email VARCHAR(255) UNIQUE NOT NULL,
        email_verified BOOLEAN DEFAULT FALSE,
        password_hash TEXT,
        google_id TEXT UNIQUE,
        phone VARCHAR(20),
        avatar_url TEXT,
        bio TEXT,
        university_id UUID REFERENCES universities(id),
        faculty_id UUID,
        department_id UUID,
        student_level VARCHAR(10),
        account_type VARCHAR(20) DEFAULT 'player',
        is_verified_student BOOLEAN DEFAULT FALSE,
        is_banned BOOLEAN DEFAULT FALSE,
        ban_reason TEXT,
        created_at TIMESTAMPTZ DEFAULT NOW(),
        updated_at TIMESTAMPTZ DEFAULT NOW(),
        last_active TIMESTAMPTZ
      )
    `);

    await q.query(`
      CREATE TABLE game_ratings (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        user_id UUID REFERENCES users(id) ON DELETE CASCADE,
        game_type VARCHAR(30) NOT NULL,
        rating INTEGER DEFAULT 1000,
        rating_deviation FLOAT DEFAULT 350,
        volatility FLOAT DEFAULT 0.06,
        peak_rating INTEGER DEFAULT 1000,
        games_played INTEGER DEFAULT 0,
        wins INTEGER DEFAULT 0,
        losses INTEGER DEFAULT 0,
        draws INTEGER DEFAULT 0,
        is_provisional BOOLEAN DEFAULT TRUE,
        last_game_at TIMESTAMPTZ,
        UNIQUE(user_id, game_type)
      )
    `);

    await q.query(`
      CREATE TABLE matches (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        game_type VARCHAR(30) NOT NULL,
        time_control VARCHAR(20),
        player_1_id UUID REFERENCES users(id),
        player_2_id UUID REFERENCES users(id),
        result VARCHAR(20),
        winner_id UUID REFERENCES users(id),
        move_log JSONB,
        pgn TEXT,
        player_1_rating_before INTEGER,
        player_1_rating_after INTEGER,
        player_2_rating_before INTEGER,
        player_2_rating_after INTEGER,
        is_rated BOOLEAN DEFAULT TRUE,
        tournament_id UUID,
        anti_cheat_score_p1 FLOAT,
        anti_cheat_score_p2 FLOAT,
        started_at TIMESTAMPTZ,
        ended_at TIMESTAMPTZ,
        duration_seconds INTEGER,
        created_at TIMESTAMPTZ DEFAULT NOW()
      )
    `);

    await q.query(`CREATE INDEX idx_matches_player1 ON matches(player_1_id)`);
    await q.query(`CREATE INDEX idx_matches_player2 ON matches(player_2_id)`);
    await q.query(`CREATE INDEX idx_matches_game_type ON matches(game_type)`);
    await q.query(`CREATE INDEX idx_users_university ON users(university_id)`);
  }

  public async down(q: QueryRunner): Promise<void> {
    await q.query(`DROP TABLE IF EXISTS matches`);
    await q.query(`DROP TABLE IF EXISTS game_ratings`);
    await q.query(`DROP TABLE IF EXISTS users`);
    await q.query(`DROP TABLE IF EXISTS universities`);
  }
}
