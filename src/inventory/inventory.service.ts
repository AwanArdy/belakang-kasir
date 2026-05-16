import { Injectable, Inject } from '@nestjs/common';
import { DRIZZLE } from '../database/database.module';
import { NodePgDatabase } from 'drizzle-orm/node-postgres';
import * as schema from '../database/schema';
import { eq } from 'drizzle-orm';
import { CreateCategoryDto, CreateIngredientDto, CreateRecipeDto } from './dto/inventory.dto';

@Injectable()
export class InventoryService {
  constructor(
    @Inject(DRIZZLE) private db: NodePgDatabase<typeof schema>,
  ) {}

  // Categories
  async findCategories(outlet_id: string) {
    return this.db.query.categories.findMany({
      where: eq(schema.categories.outlet_id, outlet_id),
    });
  }

  async createCategory(outlet_id: string, dto: CreateCategoryDto) {
    await this.db.insert(schema.categories).values({ 
      ...dto, 
      outlet_id 
    }).onConflictDoNothing();
    return { message: 'Category processed' };
  }

  // Units
  async findUnits() {
    return this.db.query.units.findMany();
  }

  // Ingredients
  async findIngredients(outlet_id: string) {
    return this.db.query.ingredients.findMany({
      where: eq(schema.ingredients.outlet_id, outlet_id),
    });
  }

  async createIngredient(outlet_id: string, dto: CreateIngredientDto) {
    // Ensure unit exists
    try {
      await this.db.insert(schema.units).values({ 
        id: dto.unit.toLowerCase(), 
        name: dto.unit 
      }).onConflictDoNothing();
    } catch (e) {}

    await this.db.insert(schema.ingredients).values({ 
      ...dto,
      unit: dto.unit.toLowerCase(),
      outlet_id,
      stock: (dto.stock || 0).toString(),
      min_stock: (dto.min_stock || 0).toString(),
      avg_cost: (dto.avg_cost || 0).toString(),
    });
    return { message: 'Ingredient created' };
  }

  // Recipes
  async createRecipe(dto: CreateRecipeDto) {
    await this.db.insert(schema.recipes).values({
      ...dto,
      quantity: dto.quantity.toString(),
    });
    return { message: 'Recipe item added' };
  }
}
