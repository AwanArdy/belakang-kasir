import { Injectable, Inject } from '@nestjs/common';
import { DRIZZLE } from '../database/database.module';
import { NodePgDatabase } from 'drizzle-orm/node-postgres';
import * as schema from '../database/schema';
import { eq } from 'drizzle-orm';
import { CreateExpenseDto } from './dto/expense.dto';

@Injectable()
export class ExpensesService {
  constructor(
    @Inject(DRIZZLE) private db: NodePgDatabase<typeof schema>,
  ) {}

  async findAll(outlet_id: string) {
    return this.db.query.expenses.findMany({
      where: eq(schema.expenses.outlet_id, outlet_id),
      orderBy: (expenses, { desc }) => [desc(expenses.created_at)],
    });
  }

  async create(outlet_id: string, dto: CreateExpenseDto) {
    await this.db.insert(schema.expenses).values({
      ...dto,
      outlet_id,
      amount: dto.amount.toString(),
    });
    return { message: 'Expense recorded' };
  }
}
