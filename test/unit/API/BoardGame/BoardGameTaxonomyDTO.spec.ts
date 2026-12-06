import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { describe, expect, it } from 'vitest';
import { CreateBoardGameDTO } from '../../../../src/API/BoardGame/Create/CreateBoardGameDTO.js';
import { PageQueryDTO } from '../../../../src/API/BoardGame/List/PageQueryDTO.js';
import { UpdateBoardGameDTO } from '../../../../src/API/BoardGame/Update/UpdateBoardGameDTO.js';
import { BoardGame } from '../../../../src/Domain/BoardGame/BoardGame.js';
import { toBoardGameResponse } from '../../../../src/API/BoardGame/BoardGameResponse.js';

const categoryId = '6f1b7c2e-8a4d-4e1a-9c3b-2d5f6a7b8c9d';
const mechanicId = 'a1b2c3d4-e5f6-4789-a012-3456789abcde';

describe('board game taxonomy DTOs', () => {
    it('accepts system uuids and a ludopedia snapshot on create', async () => {
        const dto = plainToInstance(CreateBoardGameDTO, {
            ...baseGame(),
            categoryIds: [categoryId],
            mechanicIds: [mechanicId],
            ludopediaCategories: [{ id: 12, name: '  Abstrato ' }],
            ludopediaMechanics: [{ id: 4, name: 'Tile Placement' }],
        });

        expect(await validate(dto)).toEqual([]);
        expect(dto.ludopediaCategories?.[0]?.name).toBe('Abstrato');
    });

    it('accepts empty taxonomy lists on create', async () => {
        const dto = plainToInstance(CreateBoardGameDTO, {
            ...baseGame(),
            categoryIds: [],
            mechanicIds: [],
            ludopediaCategories: [],
            ludopediaMechanics: [],
        });

        expect(await validate(dto)).toEqual([]);
    });

    it('rejects a repeated ludopedia id, a non-positive id, and an invalid name', async () => {
        await expect(
            errorsOf(CreateBoardGameDTO, {
                ...baseGame(),
                ludopediaCategories: [
                    { id: 1, name: 'Euro' },
                    { id: 1, name: 'Família' },
                ],
            }),
        ).resolves.toContain('ludopediaCategories');
        await expect(
            errorsOf(CreateBoardGameDTO, {
                ...baseGame(),
                ludopediaMechanics: [{ id: 0, name: 'Blefe' }],
            }),
        ).resolves.toContain('ludopediaMechanics');
        await expect(
            errorsOf(CreateBoardGameDTO, {
                ...baseGame(),
                ludopediaMechanics: [{ id: 1.5, name: 'Blefe' }],
            }),
        ).resolves.toContain('ludopediaMechanics');
        await expect(
            errorsOf(UpdateBoardGameDTO, {
                ludopediaCategories: [{ id: 2, name: '   ' }],
            }),
        ).resolves.toContain('ludopediaCategories');
        await expect(
            errorsOf(UpdateBoardGameDTO, {
                ludopediaCategories: [{ id: 2, name: 'a'.repeat(81) }],
            }),
        ).resolves.toContain('ludopediaCategories');
    });

    it('replaces the ludopedia snapshot on update when the lists are valid', async () => {
        const dto = plainToInstance(UpdateBoardGameDTO, {
            ludopediaCategories: [{ id: 9, name: ' Família ' }],
            ludopediaMechanics: [],
        });

        expect(await validate(dto)).toEqual([]);
        expect(dto.ludopediaCategories).toEqual([
            expect.objectContaining({ id: 9, name: 'Família' }),
        ]);
        expect(dto.ludopediaMechanics).toEqual([]);
    });

    it('filters the board game page by system category and mechanic uuids', async () => {
        const dto = plainToInstance(PageQueryDTO, {
            page: '2',
            pageSize: '10',
            categoryId,
            mechanicId,
        });

        expect(await validate(dto)).toEqual([]);
        expect(dto.categoryId).toBe(categoryId);
        expect(dto.mechanicId).toBe(mechanicId);

        const invalid = plainToInstance(PageQueryDTO, {
            categoryId: '12',
            mechanicId: 'nao-uuid',
        });
        const properties = (await validate(invalid)).map(
            (error) => error.property,
        );
        expect(properties).toEqual(
            expect.arrayContaining(['categoryId', 'mechanicId']),
        );
    });
});

describe('toBoardGameResponse', () => {
    it('returns system ids and the ludopedia snapshot together', () => {
        const game = BoardGame.create({
            userId: 'owner',
            name: 'Azul',
            level: 1,
            complexity: 1.8,
            playTimeMinutes: 45,
            minPlayers: 2,
            maxPlayers: 4,
            categoryIds: [categoryId],
            mechanicIds: [mechanicId],
            ludopediaCategories: [{ id: 12, name: 'Abstrato' }],
            ludopediaMechanics: [{ id: 4, name: 'Tile Placement' }],
            now: new Date('2026-10-14T12:00:00.000Z'),
        });

        expect(toBoardGameResponse(game)).toMatchObject({
            categoryIds: [categoryId],
            mechanicIds: [mechanicId],
            ludopediaCategories: [{ id: 12, name: 'Abstrato' }],
            ludopediaMechanics: [{ id: 4, name: 'Tile Placement' }],
        });
    });
});

function baseGame() {
    return {
        name: 'Azul',
        level: 1,
        complexity: 1.8,
        playTimeMinutes: 45,
        minPlayers: 2,
        maxPlayers: 4,
    };
}

async function errorsOf(
    type: new () => object,
    value: object,
): Promise<string[]> {
    const dto = plainToInstance(type, value);
    const errors = await validate(dto);
    return errors.map((error) => error.property);
}
