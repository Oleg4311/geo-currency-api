import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  ArrayNotEmpty,
  IsArray,
  IsBoolean,
  IsNotEmpty,
  IsOptional,
  IsString,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';

export class CurrencyDto {
  @ApiProperty({ example: 'USD', description: 'Код валюты (ISO 4217)' })
  @IsString()
  @IsNotEmpty()
  code!: string;

  @ApiProperty({ example: 'Доллар США', description: 'Название валюты' })
  @IsString()
  @IsNotEmpty()
  name!: string;

  @ApiPropertyOptional({ example: true, description: 'Активна ли валюта (по умолчанию true)' })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}

export class CreateCountryDto {
  @ApiProperty({ example: 'США', description: 'Название страны' })
  @IsString()
  @IsNotEmpty()
  name!: string;

  @ApiProperty({ example: 'US', description: 'ISO-код страны' })
  @IsString()
  @IsNotEmpty()
  isoCode!: string;

  @ApiProperty({ type: [CurrencyDto] })
  @IsArray()
  @ArrayNotEmpty()
  @ValidateNested({ each: true })
  @Type(() => CurrencyDto)
  currencies!: CurrencyDto[];

  @ApiPropertyOptional({ example: true, description: 'Активна ли страна (по умолчанию true)' })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}
