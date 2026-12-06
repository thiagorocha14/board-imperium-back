import { describe, expect, it } from 'vitest';
import { ListBoardGames } from '../../../../../src/Domain/BoardGame/List/ListBoardGames.js';
import type { BoardGameListFilters } from '../../../../../src/Domain/BoardGame/List/BoardGameListFilters.js';
import type { IBoardGameRepository } from '../../../../../src/Domain/BoardGame/IBoardGameRepository.js';
import type { Page } from '../../../../../src/Domain/Shared/Page.js';
import type { BoardGame } from '../../../../../src/Domain/BoardGame/BoardGame.js';

const categoryId = '6f1b7c2e-8a4d-4e1a-9c3b-2d5f6a7b8c9d';
const mechanicId = 'a1b2c3d4-e5f6-4789-a012-3456789abcde';

describe('ListBoardGames', () => {
    it('forwards system category and mechanic filters together', async () => {
        const seen: {
            userId: string;
            page: number;
            pageSize: number;
            filters?: BoardGameListFilters;
        }[] = [];
        const boardGames = {
            async findPageForUser(
                userId: string,
                page: number,
                pageSize: number,
                filters?: BoardGameListFilters,
            ): Promise<Page<BoardGame>> {
                seen.push({ userId, page, pageSize, filters });
                return { items: [], page, pageSize, totalItems: 0 };
            },
        } as IBoardGameRepository;

        await new ListBoardGames(boardGames).execute({
            userId: 'owner',
            page: 2,
            pageSize: 10,
            categoryId,
            mechanicId,
        });

        expect(seen).toEqual([
            {
                userId: 'owner',
                page: 2,
                pageSize: 10,
                filters: { categoryId, mechanicId },
            },
        ]);
    });
});
