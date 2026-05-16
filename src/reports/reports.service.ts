import { Injectable, Inject } from '@nestjs/common';
import { DRIZZLE } from '../database/database.module';
import { NodePgDatabase } from 'drizzle-orm/node-postgres';
import * as schema from '../database/schema';
import { eq, sql, and, gte, lte } from 'drizzle-orm';

@Injectable()
export class ReportsService {
  constructor(
    @Inject(DRIZZLE) private db: NodePgDatabase<typeof schema>,
  ) {}

  async getSalesSummary(startDate?: string, endDate?: string) {
    const filters = [];
    if (startDate) filters.push(gte(schema.transactions.created_at, new Date(startDate)));
    if (endDate) filters.push(lte(schema.transactions.created_at, new Date(endDate)));

    return this.db.select({
      outlet_id: schema.transactions.outlet_id,
      total_sales: sql<number>`sum(${schema.transactions.total_amount})`,
      transaction_count: sql<number>`count(${schema.transactions.id})`,
    })
    .from(schema.transactions)
    .where(filters.length > 0 ? and(...filters) : undefined)
    .groupBy(schema.transactions.outlet_id);
  }

  async getInventoryStatus() {
    return this.db.select()
      .from(schema.ingredients)
      .where(sql`${schema.ingredients.stock} <= ${schema.ingredients.min_stock}`);
  }

  async getTransactions() {
    return this.db.query.transactions.findMany({
      orderBy: (transactions, { desc }) => [desc(transactions.created_at)],
      limit: 50,
    });
  }
}
