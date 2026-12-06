import type { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateBoardGameLudopediaTaxonomy1760400000000 implements MigrationInterface {
    name = 'CreateBoardGameLudopediaTaxonomy1760400000000';

    async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`
      CREATE TABLE \`board_game_ludopedia_categories\` (
        \`board_game_id\` CHAR(36) NOT NULL,
        \`ludopedia_category_id\` INT NOT NULL,
        \`name\` VARCHAR(80) NOT NULL,
        \`created_at\` DATETIME(6) NOT NULL,
        \`updated_at\` DATETIME(6) NOT NULL,
        PRIMARY KEY (\`board_game_id\`, \`ludopedia_category_id\`),
        CONSTRAINT \`fk_board_game_ludopedia_categories_board_game_id\`
          FOREIGN KEY (\`board_game_id\`) REFERENCES \`board_games\` (\`id\`) ON DELETE CASCADE
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);

        await queryRunner.query(`
      CREATE TABLE \`board_game_ludopedia_mechanics\` (
        \`board_game_id\` CHAR(36) NOT NULL,
        \`ludopedia_mechanic_id\` INT NOT NULL,
        \`name\` VARCHAR(80) NOT NULL,
        \`created_at\` DATETIME(6) NOT NULL,
        \`updated_at\` DATETIME(6) NOT NULL,
        PRIMARY KEY (\`board_game_id\`, \`ludopedia_mechanic_id\`),
        CONSTRAINT \`fk_board_game_ludopedia_mechanics_board_game_id\`
          FOREIGN KEY (\`board_game_id\`) REFERENCES \`board_games\` (\`id\`) ON DELETE CASCADE
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);
    }

    async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(
            'DROP TABLE IF EXISTS `board_game_ludopedia_mechanics`',
        );
        await queryRunner.query(
            'DROP TABLE IF EXISTS `board_game_ludopedia_categories`',
        );
    }
}
