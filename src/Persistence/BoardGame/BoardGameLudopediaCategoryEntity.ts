import { Column, Entity, ForeignKey, PrimaryColumn } from 'typeorm';
import { BoardGameEntity } from './BoardGameEntity.js';

@Entity('board_game_ludopedia_categories')
export class BoardGameLudopediaCategoryEntity {
    @ForeignKey(() => BoardGameEntity, {
        name: 'fk_board_game_ludopedia_categories_board_game_id',
        onDelete: 'CASCADE',
    })
    @PrimaryColumn({ type: 'char', length: 36 })
    boardGameId: string;

    @PrimaryColumn({ type: 'int' })
    ludopediaCategoryId: number;

    @Column({ type: 'varchar', length: 80 })
    name: string;

    @Column({ type: 'datetime', precision: 6 })
    createdAt: Date;

    @Column({ type: 'datetime', precision: 6 })
    updatedAt: Date;
}
