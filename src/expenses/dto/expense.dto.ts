import { IsString, IsNumber, IsOptional } from 'class-validator';

export class CreateExpenseDto {
  @IsString()
  id: string;

  @IsString()
  name: string;

  @IsNumber()
  amount: number;

  @IsOptional()
  @IsString()
  unit?: string;

  @IsString()
  category: string;

  @IsOptional()
  @IsString()
  description?: string;
}
