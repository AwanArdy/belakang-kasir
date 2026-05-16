import { IsString, IsNumber, IsOptional } from 'class-validator';

export class CreateCategoryDto {
  @IsString()
  id: string;

  @IsString()
  name: string;
}

export class CreateIngredientDto {
  @IsString()
  id: string;

  @IsString()
  name: string;

  @IsString()
  unit: string;

  @IsOptional()
  @IsNumber()
  stock?: number;

  @IsOptional()
  @IsNumber()
  min_stock?: number;

  @IsOptional()
  @IsNumber()
  avg_cost?: number;
}

export class CreateRecipeDto {
  @IsString()
  product_id: string;

  @IsString()
  ingredient_id: string;

  @IsNumber()
  quantity: number;
}
