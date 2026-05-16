import { IsString, IsOptional, IsEnum } from 'class-validator';

export class CreateAuditLogDto {
  @IsString()
  action: string;

  @IsOptional()
  @IsString()
  details?: string;

  @IsEnum(['access', 'create', 'update', 'delete'])
  type: 'access' | 'create' | 'update' | 'delete';
}
