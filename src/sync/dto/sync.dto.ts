import { IsArray } from 'class-validator';

export class PushDto {
  @IsArray()
  transactions: any[];

  @IsArray()
  shifts: any[];

  @IsArray()
  stock_logs: any[];
}
