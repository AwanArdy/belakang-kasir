import { IsString, IsNumber, IsOptional } from 'class-validator';
import { PartialType } from '@nestjs/mapped-types';

export class CreateProductDto {
  @IsString()
  id: string;

  @IsString()
  name: string;

  @IsString()
  category_id: string;

  @IsString()
  unit_id: string;

  @IsNumber()
  selling_price: number;

  @IsOptional()
  @IsNumber()
  hpp?: number;

  @IsOptional()
  @IsString()
  emoji?: string;
}

export class UpdateProductDto extends PartialType(CreateProductDto) {}
