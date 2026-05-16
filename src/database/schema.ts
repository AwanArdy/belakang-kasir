import { pgTable, varchar, uuid, decimal, timestamp, jsonb, text } from 'drizzle-orm/pg-core';
import { relations } from 'drizzle-orm';

export const categories = pgTable('categories', {
  id: varchar('id', { length: 50 }).primaryKey(),
  outlet_id: uuid('outlet_id').notNull(),
  name: varchar('name', { length: 100 }).notNull(),
  updated_at: timestamp('updated_at').defaultNow().notNull(),
});

export const units = pgTable('units', {
  id: varchar('id', { length: 20 }).primaryKey(),
  name: varchar('name', { length: 50 }).notNull(),
  updated_at: timestamp('updated_at').defaultNow().notNull(),
});

export const products = pgTable('products', {
  id: varchar('id', { length: 50 }).primaryKey(),
  outlet_id: uuid('outlet_id').notNull(),
  category_id: varchar('category_id', { length: 50 }).references(() => categories.id),
  unit_id: varchar('unit_id', { length: 20 }).references(() => units.id),
  name: varchar('name', { length: 100 }).notNull(),
  selling_price: decimal('selling_price', { precision: 12, scale: 2 }).notNull(),
  hpp: decimal('hpp', { precision: 12, scale: 2 }),
  emoji: varchar('emoji', { length: 10 }),
  updated_at: timestamp('updated_at').defaultNow().notNull(),
});

export const roles = pgTable('roles', {
  id: varchar('id', { length: 20 }).primaryKey(),
  permissions: jsonb('permissions'),
  updated_at: timestamp('updated_at').defaultNow().notNull(),
});

export const users = pgTable('users', {
  id: uuid('id').primaryKey().defaultRandom(),
  outlet_id: uuid('outlet_id').notNull(),
  name: varchar('name', { length: 100 }).notNull(),
  email: varchar('email', { length: 100 }).notNull().unique(),
  password: text('password').notNull(),
  role_id: varchar('role_id', { length: 20 }).references(() => roles.id),
  updated_at: timestamp('updated_at').defaultNow().notNull(),
});

export const ingredients = pgTable('ingredients', {
  id: varchar('id', { length: 50 }).primaryKey(),
  outlet_id: uuid('outlet_id').notNull(),
  name: varchar('name', { length: 100 }).notNull(),
  unit: varchar('unit', { length: 20 }).notNull(),
  stock: decimal('stock', { precision: 12, scale: 2 }).default('0').notNull(),
  min_stock: decimal('min_stock', { precision: 12, scale: 2 }).default('0').notNull(),
  avg_cost: decimal('avg_cost', { precision: 12, scale: 2 }).default('0'),
  updated_at: timestamp('updated_at').defaultNow().notNull(),
});

export const recipes = pgTable('recipes', {
  product_id: varchar('product_id', { length: 50 }).references(() => products.id).notNull(),
  ingredient_id: varchar('ingredient_id', { length: 50 }).references(() => ingredients.id).notNull(),
  quantity: decimal('quantity', { precision: 12, scale: 2 }).notNull(),
  updated_at: timestamp('updated_at').defaultNow().notNull(),
});

export const audit_logs = pgTable('audit_logs', {
  id: uuid('id').primaryKey().defaultRandom(),
  outlet_id: uuid('outlet_id').notNull(),
  user_id: uuid('user_id').references(() => users.id),
  action: text('action').notNull(),
  details: text('details'),
  type: varchar('type', { length: 20 }).notNull(), // 'access' | 'create' | 'update' | 'delete'
  created_at: timestamp('created_at').defaultNow().notNull(),
});

export const transactions = pgTable('transactions', {
  id: varchar('id', { length: 50 }).primaryKey(),
  outlet_id: uuid('outlet_id').notNull(),
  cashier_id: uuid('cashier_id'),
  member_id: uuid('member_id'),
  total_amount: decimal('total_amount', { precision: 12, scale: 2 }).notNull(),
  payment_method: varchar('payment_method', { length: 10 }),
  created_at: timestamp('created_at').defaultNow().notNull(),
  updated_at: timestamp('updated_at').defaultNow().notNull(),
});

export const transaction_items = pgTable('transaction_items', {
  id: uuid('id').primaryKey().defaultRandom(),
  transaction_id: varchar('transaction_id', { length: 50 }).references(() => transactions.id),
  product_id: varchar('product_id', { length: 50 }).references(() => products.id),
  quantity: decimal('quantity', { precision: 12, scale: 2 }).notNull(),
  price_at_time: decimal('price_at_time', { precision: 12, scale: 2 }).notNull(),
  subtotal: decimal('subtotal', { precision: 12, scale: 2 }).notNull(),
});

export const shifts = pgTable('shifts', {
  id: varchar('id', { length: 50 }).primaryKey(),
  outlet_id: uuid('outlet_id').notNull(),
  user_id: uuid('user_id').references(() => users.id),
  start_time: timestamp('start_time').notNull(),
  end_time: timestamp('end_time'),
  initial_cash: decimal('initial_cash', { precision: 12, scale: 2 }).notNull(),
  final_cash: decimal('final_cash', { precision: 12, scale: 2 }),
  expected_cash: decimal('expected_cash', { precision: 12, scale: 2 }).notNull(),
  status: varchar('status', { length: 20 }).notNull(),
  updated_at: timestamp('updated_at').defaultNow().notNull(),
});

export const stock_logs = pgTable('stock_logs', {
  id: uuid('id').primaryKey().defaultRandom(),
  outlet_id: uuid('outlet_id').notNull(),
  ingredient_id: varchar('ingredient_id', { length: 50 }).references(() => ingredients.id),
  change_amount: decimal('change_amount', { precision: 12, scale: 2 }).notNull(),
  type: varchar('type', { length: 20 }).notNull(),
  reference_id: varchar('reference_id', { length: 50 }),
  created_at: timestamp('created_at').defaultNow().notNull(),
});

// RELATIONS
export const categoriesRelations = relations(categories, ({ many }) => ({
  products: many(products),
}));

export const unitsRelations = relations(units, ({ many }) => ({
  products: many(products),
}));

export const productsRelations = relations(products, ({ one, many }) => ({
  category: one(categories, {
    fields: [products.category_id],
    references: [categories.id],
  }),
  unit: one(units, {
    fields: [products.unit_id],
    references: [units.id],
  }),
  recipes: many(recipes),
}));

export const ingredientsRelations = relations(ingredients, ({ many }) => ({
  recipes: many(recipes),
}));

export const recipesRelations = relations(recipes, ({ one }) => ({
  product: one(products, {
    fields: [recipes.product_id],
    references: [products.id],
  }),
  ingredient: one(ingredients, {
    fields: [recipes.ingredient_id],
    references: [ingredients.id],
  }),
}));

export const expenses = pgTable('expenses', {
  id: varchar('id', { length: 50 }).primaryKey(),
  outlet_id: uuid('outlet_id').notNull(),
  name: varchar('name', { length: 100 }).notNull(),
  amount: decimal('amount', { precision: 12, scale: 2 }).notNull(),
  unit: varchar('unit', { length: 20 }),
  category: varchar('category', { length: 50 }).notNull(),
  description: text('description'),
  created_at: timestamp('created_at').defaultNow().notNull(),
});
