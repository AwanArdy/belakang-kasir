import { Injectable, Inject } from '@nestjs/common';
import { DRIZZLE } from '../database/database.module';
import { NodePgDatabase } from 'drizzle-orm/node-postgres';
import * as schema from '../database/schema';
import { CreateAuditLogDto } from './dto/audit-log.dto';

@Injectable()
export class AuditLogsService {
  constructor(
    @Inject(DRIZZLE) private db: NodePgDatabase<typeof schema>,
  ) {}

  async create(outlet_id: string, user_id: string, dto: CreateAuditLogDto) {
    await this.db.insert(schema.audit_logs).values({
      outlet_id,
      user_id,
      action: dto.action,
      details: dto.details,
      type: dto.type,
    });
    return { message: 'Audit log added' };
  }
}
