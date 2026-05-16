import { Injectable, Inject } from '@nestjs/common';
import { DRIZZLE } from '../database/database.module';
import { NodePgDatabase } from 'drizzle-orm/node-postgres';
import * as schema from '../database/schema';
import { eq, gt, and } from 'drizzle-orm';
import { PushDto } from './dto/sync.dto';

@Injectable()
export class SyncService {
  constructor(
    @Inject(DRIZZLE) private db: NodePgDatabase<typeof schema>,
  ) {}

  async pull(outlet_id: string, lastSyncStr?: string) {
    const lastSync = lastSyncStr ? new Date(lastSyncStr) : new Date(0);

    const [cats, unts, prods, ings, recs] = await Promise.all([
      this.db.query.categories.findMany({ 
        where: and(eq(schema.categories.outlet_id, outlet_id), gt(schema.categories.updated_at, lastSync)) 
      }),
      this.db.query.units.findMany({ 
        where: gt(schema.units.updated_at, lastSync) 
      }),
      this.db.query.products.findMany({ 
        where: and(eq(schema.products.outlet_id, outlet_id), gt(schema.products.updated_at, lastSync)) 
      }),
      this.db.query.ingredients.findMany({ 
        where: and(eq(schema.ingredients.outlet_id, outlet_id), gt(schema.ingredients.updated_at, lastSync)) 
      }),
      this.db.query.recipes.findMany({ 
        where: gt(schema.recipes.updated_at, lastSync) 
      }),
    ]);

    return {
      categories: cats,
      units: unts,
      products: prods,
      ingredients: ings,
      recipes: recs,
      serverTime: new Date().toISOString(),
    };
  }

  async push(outlet_id: string, dto: PushDto) {
    const { transactions, shifts, stock_logs } = dto;

    await this.db.transaction(async (tx) => {
      // Ingest Transactions
      if (transactions) {
        for (const trx of transactions) {
          const { isSynced, items, ...cleanTrx } = trx;
          
          if (cleanTrx.created_at) cleanTrx.created_at = new Date(cleanTrx.created_at);
          if (cleanTrx.updated_at) cleanTrx.updated_at = new Date(cleanTrx.updated_at);

          await tx.insert(schema.transactions)
            .values({ ...cleanTrx, outlet_id })
            .onConflictDoUpdate({
              target: schema.transactions.id,
              set: { updated_at: new Date() }
            });
        }
      }

      // Ingest Shifts
      if (shifts) {
        for (const shift of shifts) {
          const { isSynced, ...cleanShift } = shift;
          if (cleanShift.start_time) cleanShift.start_time = new Date(cleanShift.start_time);
          if (cleanShift.end_time) cleanShift.end_time = new Date(cleanShift.end_time);

          await tx.insert(schema.shifts)
            .values({ ...cleanShift, outlet_id })
            .onConflictDoUpdate({
              target: schema.shifts.id,
              set: { updated_at: new Date() }
            });
        }
      }

      // Ingest Stock Logs
      if (stock_logs) {
        for (const log of stock_logs) {
          const { isSynced, ...cleanLog } = log;
          if (cleanLog.created_at) cleanLog.created_at = new Date(cleanLog.created_at);

          await tx.insert(schema.stock_logs)
            .values({ ...cleanLog, outlet_id })
            .onConflictDoNothing();
        }
      }
    });

    return { message: 'Push successful' };
  }
}
