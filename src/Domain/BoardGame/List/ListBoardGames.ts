import { Inject, Injectable } from '@nestjs/common';
import { assertPage, type Page } from '../../Shared/Page.js';
import type { BoardGame } from '../BoardGame.js';
import {
    BOARD_GAME_REPOSITORY,
    type IBoardGameRepository,
} from '../IBoardGameRepository.js';
import type { BoardGameListFilters } from './BoardGameListFilters.js';

@Injectable()
export class ListBoardGames {
    constructor(
        @Inject(BOARD_GAME_REPOSITORY)
        private readonly boardGames: IBoardGameRepository,
    ) {}

    async execute(input: {
        userId: string;
        page: number;
        pageSize: number;
        categoryId?: string;
        mechanicId?: string;
    }): Promise<Page<BoardGame>> {
        assertPage(input.page, input.pageSize);
        const filters: BoardGameListFilters = {
            ...(input.categoryId !== undefined
                ? { categoryId: input.categoryId }
                : {}),
            ...(input.mechanicId !== undefined
                ? { mechanicId: input.mechanicId }
                : {}),
        };
        return this.boardGames.findPageForUser(
            input.userId,
            input.page,
            input.pageSize,
            filters,
        );
    }
}
