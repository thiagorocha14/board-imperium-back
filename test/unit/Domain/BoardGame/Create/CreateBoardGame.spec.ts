import { describe, expect, it } from 'vitest';
import { BoardGame } from '../../../../../src/Domain/BoardGame/BoardGame.js';
import { CreateBoardGame } from '../../../../../src/Domain/BoardGame/Create/CreateBoardGame.js';
import type { IBoardGameRepository } from '../../../../../src/Domain/BoardGame/IBoardGameRepository.js';
import { Category } from '../../../../../src/Domain/Category/Category.js';
import type { ICategoryRepository } from '../../../../../src/Domain/Category/ICategoryRepository.js';
import { Mechanic } from '../../../../../src/Domain/Mechanic/Mechanic.js';
import type { IMechanicRepository } from '../../../../../src/Domain/Mechanic/IMechanicRepository.js';
import { NotFoundError } from '../../../../../src/Domain/Shared/DomainError.js';
import type { IUnitOfWork } from '../../../../../src/Domain/Shared/IUnitOfWork.js';
import type { Page } from '../../../../../src/Domain/Shared/Page.js';

const now = new Date('2026-10-14T12:00:00.000Z');
const strategyId = '6f1b7c2e-8a4d-4e1a-9c3b-2d5f6a7b8c9d';
const familyId = 'a1b2c3d4-e5f6-4789-a012-3456789abcde';

describe('CreateBoardGame', () => {
    it('stores system links and the ludopedia snapshot together', async () => {
        const strategy = Category.create({
            userId: 'owner',
            name: 'Estratégia',
            now,
        });
        const family = Mechanic.rehydrate({
            id: familyId,
            name: 'Familiar',
            description: null,
            createdAt: now,
            updatedAt: now,
        });
        const repository = new RecordingBoardGames();

        const game = await create(repository, [strategy], [family]).execute({
            userId: 'owner',
            name: '  Azul  ',
            level: 1,
            complexity: 1.8,
            playTimeMinutes: 45,
            minPlayers: 2,
            maxPlayers: 4,
            purchasedAt: null,
            imageUrl: null,
            categoryIds: [strategy.id],
            mechanicIds: [family.id],
            ludopediaCategories: [
                { id: 12, name: '  Abstrato ' },
                { id: 12, name: 'Duplicado' },
            ],
            ludopediaMechanics: [{ id: 4, name: 'Tile Placement' }],
        });

        expect(repository.saved).toEqual([game]);
        expect(game.name).toBe('Azul');
        expect(game.categoryIds).toEqual([strategy.id]);
        expect(game.mechanicIds).toEqual([family.id]);
        expect(game.ludopediaCategories).toEqual([
            { id: 12, name: 'Abstrato' },
        ]);
        expect(game.ludopediaMechanics).toEqual([
            { id: 4, name: 'Tile Placement' },
        ]);
    });

    it('accepts empty system links and an empty ludopedia snapshot', async () => {
        const repository = new RecordingBoardGames();

        const game = await create(repository).execute({
            userId: 'owner',
            name: 'Azul',
            level: 1,
            complexity: 1.8,
            playTimeMinutes: 45,
            minPlayers: 2,
            maxPlayers: 4,
            purchasedAt: null,
            imageUrl: null,
            categoryIds: [],
            mechanicIds: [],
            ludopediaCategories: [],
            ludopediaMechanics: [],
        });

        expect(game.categoryIds).toEqual([]);
        expect(game.mechanicIds).toEqual([]);
        expect(game.ludopediaCategories).toEqual([]);
        expect(game.ludopediaMechanics).toEqual([]);
        expect(repository.saved).toEqual([game]);
    });

    it('returns not found when a system category or mechanic does not exist', async () => {
        const foreign = Category.create({
            userId: 'intruder',
            name: 'Festa',
            now,
        });
        const repository = new RecordingBoardGames();
        const input = {
            userId: 'owner',
            name: 'Azul',
            level: 1,
            complexity: 1.8,
            playTimeMinutes: 45,
            minPlayers: 2,
            maxPlayers: 4,
            purchasedAt: null,
            imageUrl: null,
            ludopediaCategories: [{ id: 12, name: 'Abstrato' }],
            ludopediaMechanics: [{ id: 4, name: 'Tile Placement' }],
        };

        await expect(
            create(repository, [foreign]).execute({
                ...input,
                categoryIds: [foreign.id],
                mechanicIds: [],
            }),
        ).rejects.toSatisfy(
            (error: unknown) =>
                error instanceof NotFoundError &&
                error.message === 'Category not found',
        );
        await expect(
            create(repository).execute({
                ...input,
                categoryIds: [],
                mechanicIds: [strategyId],
            }),
        ).rejects.toSatisfy(
            (error: unknown) =>
                error instanceof NotFoundError &&
                error.message === 'Mechanic not found',
        );
        expect(repository.saved).toEqual([]);
    });
});

function create(
    boardGames: IBoardGameRepository,
    categories: readonly Category[] = [],
    mechanics: readonly Mechanic[] = [],
): CreateBoardGame {
    return new CreateBoardGame(
        boardGames,
        new OwnedCategories(categories),
        new KnownMechanics(mechanics),
        new ImmediateUnitOfWork(),
    );
}

class RecordingBoardGames implements IBoardGameRepository {
    readonly saved: BoardGame[] = [];

    async findByIdForUser(): Promise<BoardGame | null> {
        return null;
    }

    async findByNameForUser(): Promise<BoardGame | null> {
        return null;
    }

    async findPageForUser(): Promise<Page<BoardGame>> {
        return { items: [], page: 1, pageSize: 20, totalItems: 0 };
    }

    async findAllForUser(): Promise<BoardGame[]> {
        return [];
    }

    async drawForUser(): Promise<BoardGame | null> {
        return null;
    }

    async save(game: BoardGame): Promise<void> {
        this.saved.push(game);
    }

    async deleteForUser(): Promise<boolean> {
        return false;
    }
}

class OwnedCategories implements ICategoryRepository {
    constructor(private readonly categories: readonly Category[]) {}

    async findByIdForUser(): Promise<Category | null> {
        return null;
    }

    async findByIdsForUser(
        ids: readonly string[],
        userId: string,
    ): Promise<Category[]> {
        return this.categories.filter(
            (category) =>
                ids.includes(category.id) && category.userId === userId,
        );
    }

    async findByNameForUser(): Promise<Category | null> {
        return null;
    }

    async listForUser(): Promise<Category[]> {
        return [];
    }

    async save(): Promise<void> {}

    async deleteForUser(): Promise<boolean> {
        return false;
    }
}

class KnownMechanics implements IMechanicRepository {
    constructor(private readonly mechanics: readonly Mechanic[]) {}

    async findByIds(ids: readonly string[]): Promise<Mechanic[]> {
        return this.mechanics.filter((item) => ids.includes(item.id));
    }

    async list(): Promise<Mechanic[]> {
        return [...this.mechanics];
    }
}

class ImmediateUnitOfWork implements IUnitOfWork {
    async run<T>(work: () => Promise<T>): Promise<T> {
        return work();
    }
}
