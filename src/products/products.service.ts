import { Injectable, Inject } from '@nestjs/common';
import { DRIZZLE } from '../database/database.module';
import { NodePgDatabase } from 'drizzle-orm/node-postgres';
import * as schema from '../database/schema';
import { eq, and } from 'drizzle-orm';
import { CreateProductDto, UpdateProductDto } from './dto/product.dto';

@Injectable()
export class ProductsService {
  constructor(
    @Inject(DRIZZLE) private db: NodePgDatabase<typeof schema>,
  ) {}

  async findAll(outlet_id: string) {
    return this.db.query.products.findMany({
      where: eq(schema.products.outlet_id, outlet_id),
      with: {
        category: true,
        unit: true,
      }
    });
  }

  async create(outlet_id: string, dto: CreateProductDto) {
    // Ensure unit exists
    try {
      await this.db.insert(schema.units).values({ id: dto.unit_id, name: dto.unit_id }).onConflictDoNothing();
    } catch (e) {}

    await this.db.insert(schema.products).values({
      ...dto,
      outlet_id,
      selling_price: dto.selling_price.toString(),
      hpp: dto.hpp?.toString(),
    });

    return { message: 'Product created' };
  }

  async update(outlet_id: string, id: string, dto: UpdateProductDto) {
    await this.db.update(schema.products)
      .set({
        ...dto,
        selling_price: dto.selling_price?.toString(),
        hpp: dto.hpp?.toString(),
        updated_at: new Date(),
      })
      .where(and(eq(schema.products.id, id), eq(schema.products.outlet_id, outlet_id)));
    return { message: 'Product updated' };
  }

  async remove(outlet_id: string, id: string) {
    await this.db.delete(schema.products)
      .where(and(eq(schema.products.id, id), eq(schema.products.outlet_id, outlet_id)));
    return { message: 'Product deleted' };
  }
}
