import { ApiProperty } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsInt, IsString, MaxLength, Min, MinLength } from 'class-validator';
import { CATEGORY_NAME_MAX } from '../../Domain/Category/Category.js';

export class LudopediaTaxonDTO {
    @ApiProperty({ minimum: 1, example: 12 })
    @IsInt()
    @Min(1)
    id: number;

    @ApiProperty({ minLength: 1, maxLength: CATEGORY_NAME_MAX })
    @Transform(({ value }) =>
        typeof value === 'string' ? value.trim() : value,
    )
    @IsString()
    @MinLength(1)
    @MaxLength(CATEGORY_NAME_MAX)
    name: string;
}
