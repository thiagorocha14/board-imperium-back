import type { MigrationInterface, QueryRunner } from 'typeorm';

export const SYSTEM_MECHANIC_SEEDS = [
    { id: '01a13af8-9e90-7120-ab8c-18acf0367500', name: 'Cooperativo' },
    { id: '01a13af8-9e95-7209-9369-46a4e26c8672', name: 'Deckbuilding' },
    { id: '01a13af8-9e95-7209-9369-496c7489b191', name: 'Tile Placement' },
    {
        id: '01a13af8-9e95-7209-9369-4dc7796c2d23',
        name: 'Alocação de Trabalhadores',
    },
    { id: '01a13af8-9e95-7209-9369-51106f0625ab', name: 'Alocação de Dados' },
    { id: '01a13af8-9e95-7209-9369-547d0a920dcf', name: 'Dedução' },
    { id: '01a13af8-9e95-7209-9369-5932d9194651', name: 'Controle de Área' },
    { id: '01a13af8-9e96-7196-bbb7-c8de709d0292', name: 'Uso de Cartas' },
    { id: '01a13af8-9e96-7196-bbb7-ce8bff8e3f1a', name: 'Jogo de Vaza' },
    { id: '01a13af8-9e96-7196-bbb7-d040db2d883f', name: 'Memória' },
    { id: '01a13af8-9e96-7196-bbb7-d72110b98f87', name: 'Blefe' },
] as const;

export class SeedSystemMechanics1760500000000 implements MigrationInterface {
    name = 'SeedSystemMechanics1760500000000';

    async up(queryRunner: QueryRunner): Promise<void> {
        const values = SYSTEM_MECHANIC_SEEDS.map(
            () => '(?, ?, NULL, UTC_TIMESTAMP(6), UTC_TIMESTAMP(6))',
        ).join(', ');
        await queryRunner.query(
            'INSERT IGNORE INTO `mechanics` (`id`, `name`, `description`, `created_at`, `updated_at`) VALUES ' +
                values,
            SYSTEM_MECHANIC_SEEDS.flatMap((seed) => [seed.id, seed.name]),
        );
    }

    async down(queryRunner: QueryRunner): Promise<void> {
        const placeholders = SYSTEM_MECHANIC_SEEDS.map(() => '?').join(', ');
        await queryRunner.query(
            `DELETE FROM \`mechanics\` WHERE \`id\` IN (${placeholders})`,
            SYSTEM_MECHANIC_SEEDS.map((seed) => seed.id),
        );
    }
}
