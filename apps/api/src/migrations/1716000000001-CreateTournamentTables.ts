import { MigrationInterface, QueryRunner, Table, TableForeignKey, TableIndex } from 'typeorm';

export class CreateTournamentTables1716000000001 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.createTable(
      new Table({
        name: 'tournaments',
        columns: [
          {
            name: 'id',
            type: 'uuid',
            isPrimary: true,
            generationStrategy: 'uuid',
            default: 'uuid_generate_v4()',
          },
          {
            name: 'name',
            type: 'varchar',
            length: '200',
          },
          {
            name: 'description',
            type: 'text',
            isNullable: true,
          },
          {
            name: 'game_type',
            type: 'varchar',
            length: '30',
          },
          {
            name: 'time_control',
            type: 'varchar',
            length: '20',
            isNullable: true,
          },
          {
            name: 'format',
            type: 'enum',
            enum: ['single_elim', 'double_elim', 'swiss', 'round_robin'],
            default: "'single_elim'",
          },
          {
            name: 'scope',
            type: 'enum',
            enum: ['campus', 'inter_university', 'national'],
            default: "'campus'",
          },
          {
            name: 'university_id',
            type: 'uuid',
            isNullable: true,
          },
          {
            name: 'organizer_id',
            type: 'uuid',
          },
          {
            name: 'max_players',
            type: 'int',
            default: 32,
          },
          {
            name: 'min_players',
            type: 'int',
            default: 4,
          },
          {
            name: 'registration_opens_at',
            type: 'timestamptz',
            isNullable: true,
          },
          {
            name: 'registration_closes_at',
            type: 'timestamptz',
            isNullable: true,
          },
          {
            name: 'starts_at',
            type: 'timestamptz',
            isNullable: true,
          },
          {
            name: 'ends_at',
            type: 'timestamptz',
            isNullable: true,
          },
          {
            name: 'status',
            type: 'enum',
            enum: ['draft', 'published', 'registration_open', 'registration_closed', 'check_in', 'in_progress', 'completed', 'archived'],
            default: "'draft'",
          },
          {
            name: 'prize_description',
            type: 'text',
            isNullable: true,
          },
          {
            name: 'is_rated',
            type: 'boolean',
            default: true,
          },
          {
            name: 'rules',
            type: 'text',
            isNullable: true,
          },
          {
            name: 'bracket',
            type: 'jsonb',
            isNullable: true,
          },
          {
            name: 'created_at',
            type: 'timestamptz',
            default: 'now()',
          },
        ],
      }),
      true,
    );

    await queryRunner.createForeignKey(
      'tournaments',
      new TableForeignKey({
        columnNames: ['university_id'],
        referencedColumnNames: ['id'],
        referencedTableName: 'universities',
        onDelete: 'RESTRICT',
      }),
    );

    await queryRunner.createForeignKey(
      'tournaments',
      new TableForeignKey({
        columnNames: ['organizer_id'],
        referencedColumnNames: ['id'],
        referencedTableName: 'users',
        onDelete: 'CASCADE',
      }),
    );

    await queryRunner.createTable(
      new Table({
        name: 'tournament_participants',
        columns: [
          {
            name: 'id',
            type: 'uuid',
            isPrimary: true,
            generationStrategy: 'uuid',
            default: 'uuid_generate_v4()',
          },
          {
            name: 'tournament_id',
            type: 'uuid',
          },
          {
            name: 'user_id',
            type: 'uuid',
          },
          {
            name: 'seed',
            type: 'int',
            isNullable: true,
          },
          {
            name: 'checked_in',
            type: 'boolean',
            default: false,
          },
          {
            name: 'status',
            type: 'enum',
            enum: ['registered', 'checked_in', 'eliminated', 'winner'],
            default: "'registered'",
          },
          {
            name: 'registered_at',
            type: 'timestamptz',
            default: 'now()',
          },
        ],
      }),
      true,
    );

    await queryRunner.createForeignKey(
      'tournament_participants',
      new TableForeignKey({
        columnNames: ['tournament_id'],
        referencedColumnNames: ['id'],
        referencedTableName: 'tournaments',
        onDelete: 'CASCADE',
      }),
    );

    await queryRunner.createForeignKey(
      'tournament_participants',
      new TableForeignKey({
        columnNames: ['user_id'],
        referencedColumnNames: ['id'],
        referencedTableName: 'users',
        onDelete: 'CASCADE',
      }),
    );

    await queryRunner.createIndex(
      'tournament_participants',
      new TableIndex({
        columnNames: ['tournament_id', 'user_id'],
        isUnique: true,
      }),
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.dropTable('tournament_participants');
    await queryRunner.dropTable('tournaments');
  }
}
