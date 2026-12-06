import type { QueryRunner } from 'typeorm';
import { describe, expect, it } from 'vitest';
import { CreateBoardGameLudopediaTaxonomy1760400000000 } from '../../../../src/Database/Migrations/1760400000000-CreateBoardGameLudopediaTaxonomy.js';
import {
    SYSTEM_MECHANIC_SEEDS,
    SeedSystemMechanics1760500000000,
} from '../../../../src/Database/Migrations/1760500000000-SeedSystemMechanics.js';

describe('board game taxonomy migrations', () => {
    it('creates ludopedia snapshot tables linked only to the board game', async () => {
        const runner = new RecordingQueryRunner();

        await new CreateBoardGameLudopediaTaxonomy1760400000000().up(
            runner.asQueryRunner(),
        );

        expect(runner.queries).toHaveLength(2);
        expect(runner.queries[0]?.sql).toContain(
            'CREATE TABLE `board_game_ludopedia_categories`',
        );
        expect(runner.queries[0]?.sql).toContain(
            'PRIMARY KEY (`board_game_id`, `ludopedia_category_id`)',
        );
        expect(runner.queries[0]?.sql).toContain('`name` VARCHAR(80) NOT NULL');
        expect(runner.queries[0]?.sql).toContain(
            'REFERENCES `board_games` (`id`) ON DELETE CASCADE',
        );
        expect(runner.queries[0]?.sql.match(/REFERENCES/g)).toEqual([
            'REFERENCES',
        ]);
        expect(runner.queries[1]?.sql).toContain(
            'CREATE TABLE `board_game_ludopedia_mechanics`',
        );
        expect(runner.queries[1]?.sql).toContain(
            'PRIMARY KEY (`board_game_id`, `ludopedia_mechanic_id`)',
        );
        expect(runner.queries[1]?.sql.match(/REFERENCES/g)).toEqual([
            'REFERENCES',
        ]);
    });

    it('drops only the ludopedia snapshot tables', async () => {
        const runner = new RecordingQueryRunner();

        await new CreateBoardGameLudopediaTaxonomy1760400000000().down(
            runner.asQueryRunner(),
        );

        expect(runner.queries.map((query) => query.sql)).toEqual([
            'DROP TABLE IF EXISTS `board_game_ludopedia_mechanics`',
            'DROP TABLE IF EXISTS `board_game_ludopedia_categories`',
        ]);
    });

    it('seeds each system mechanic once with a unique name', async () => {
        const names = SYSTEM_MECHANIC_SEEDS.map((seed) => seed.name);
        const ids = SYSTEM_MECHANIC_SEEDS.map((seed) => seed.id);
        expect(new Set(names).size).toBe(names.length);
        expect(new Set(ids).size).toBe(ids.length);
        expect(names).toEqual([
            'Cooperativo',
            'Deckbuilding',
            'Tile Placement',
            'Alocação de Trabalhadores',
            'Alocação de Dados',
            'Dedução',
            'Controle de Área',
            'Uso de Cartas',
            'Jogo de Vaza',
            'Memória',
            'Blefe',
        ]);
        for (const id of ids) {
            expect(id).toMatch(
                /^[0-9a-f]{8}-[0-9a-f]{4}-7[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/,
            );
        }

        const runner = new RecordingQueryRunner();
        await new SeedSystemMechanics1760500000000().up(runner.asQueryRunner());

        expect(runner.queries).toHaveLength(1);
        expect(
            runner.queries[0]?.sql.startsWith('INSERT IGNORE INTO `mechanics`'),
        ).toBe(true);
        expect(runner.queries[0]?.sql).toContain('`description`');
        expect(runner.queries[0]?.sql).toContain('NULL');
        expect(runner.queries[0]?.parameters).toEqual(
            SYSTEM_MECHANIC_SEEDS.flatMap((seed) => [seed.id, seed.name]),
        );
    });

    it('removes only the seeded mechanic ids', async () => {
        const runner = new RecordingQueryRunner();

        await new SeedSystemMechanics1760500000000().down(
            runner.asQueryRunner(),
        );

        expect(runner.queries).toHaveLength(1);
        expect(runner.queries[0]?.sql).toBe(
            `DELETE FROM \`mechanics\` WHERE \`id\` IN (${SYSTEM_MECHANIC_SEEDS.map(() => '?').join(', ')})`,
        );
        expect(runner.queries[0]?.parameters).toEqual(
            SYSTEM_MECHANIC_SEEDS.map((seed) => seed.id),
        );
        expect(runner.queries[0]?.sql).not.toContain('name');
    });
});

class RecordingQueryRunner {
    readonly queries: { sql: string; parameters?: unknown[] }[] = [];

    async query(sql: string, parameters?: unknown[]): Promise<void> {
        this.queries.push({ sql, parameters });
    }

    asQueryRunner(): QueryRunner {
        return this as unknown as QueryRunner;
    }
}
