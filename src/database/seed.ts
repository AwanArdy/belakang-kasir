import { drizzle } from 'drizzle-orm/node-postgres';
import pg from 'pg';
import * as schema from './schema';
import * as bcrypt from 'bcryptjs';
import { v4 as uuidv4 } from 'uuid';
import util from 'util';
import dotenv from 'dotenv';

dotenv.config();

const pool = new pg.Pool({
  connectionString: process.env.DATABASE_URL || 'postgresql://postgres:postgres@localhost:5432/kasir_central',
});

const db = drizzle(pool, { schema });

async function seed() {
  console.log('🌱 Seeding database with Demo Data...');

  try {
    const demoOutletId = 'd0000000-0000-0000-0000-000000000001';
    const password = await bcrypt.hash('password123', 10);

    // 1. Seed Roles
    console.log('Inserting roles...');
    await db.insert(schema.roles).values([
      { id: 'superadmin', permissions: { all: true } },
      { id: 'manager', permissions: { report: true, inventory: true, products: true } },
      { id: 'cashier', permissions: { transactions: true, shifts: true } },
    ]).onConflictDoNothing({ target: schema.roles.id });

    // 2. Seed Demo Users
    console.log('Inserting demo users...');
    await db.insert(schema.users).values([
      {
        id: uuidv4(),
        name: 'Internal Developer',
        email: 'dev@teratur.id',
        password: password,
        role_id: 'superadmin',
        outlet_id: demoOutletId,
      },
      {
        id: uuidv4(),
        name: 'Owner Demo',
        email: 'demo-owner@teratur.id',
        password: password,
        role_id: 'manager',
        outlet_id: demoOutletId,
      },
      {
        id: uuidv4(),
        name: 'Cashier Demo',
        email: 'demo-cashier@teratur.id',
        password: password,
        role_id: 'cashier',
        outlet_id: demoOutletId,
      }
    ]).onConflictDoNothing({ target: schema.users.email });

    // 3. Seed Master Data (Categories & Units)
    console.log('Inserting categories and units...');
    await db.insert(schema.categories).values([
      { id: 'cat-coffee', outlet_id: demoOutletId, name: 'Coffee' },
      { id: 'cat-bakery', outlet_id: demoOutletId, name: 'Bakery' },
      { id: 'cat-noncoffee', outlet_id: demoOutletId, name: 'Non-Coffee' },
    ]).onConflictDoNothing({ target: schema.categories.id });

    await db.insert(schema.units).values([
      { id: 'pcs', name: 'Pieces' },
      { id: 'ml', name: 'Milliliters' },
      { id: 'gr', name: 'Grams' },
    ]).onConflictDoNothing({ target: schema.units.id });

    // 4. Seed Ingredients
    console.log('Inserting ingredients...');
    await db.insert(schema.ingredients).values([
      { id: 'ing-bean', outlet_id: demoOutletId, name: 'Espresso Beans', unit: 'gr', stock: '5000', min_stock: '500', avg_cost: '250' },
      { id: 'ing-milk', outlet_id: demoOutletId, name: 'Fresh Milk', unit: 'ml', stock: '10000', min_stock: '1000', avg_cost: '20' },
      { id: 'ing-sugar', outlet_id: demoOutletId, name: 'Palm Sugar', unit: 'gr', stock: '2000', min_stock: '200', avg_cost: '50' },
    ]).onConflictDoNothing({ target: schema.ingredients.id });

    // 5. Seed Products
    console.log('Inserting products...');
    await db.insert(schema.products).values([
      { 
        id: 'p-espresso', 
        outlet_id: demoOutletId, 
        category_id: 'cat-coffee', 
        unit_id: 'pcs', 
        name: 'Espresso', 
        selling_price: '15000', 
        hpp: '5000', 
        emoji: '☕' 
      },
      { 
        id: 'p-latte', 
        outlet_id: demoOutletId, 
        category_id: 'cat-coffee', 
        unit_id: 'pcs', 
        name: 'Cafe Latte', 
        selling_price: '25000', 
        hpp: '12000', 
        emoji: '🥛' 
      },
      { 
        id: 'p-croissant', 
        outlet_id: demoOutletId, 
        category_id: 'cat-bakery', 
        unit_id: 'pcs', 
        name: 'Butter Croissant', 
        selling_price: '18000', 
        hpp: '8000', 
        emoji: '🥐' 
      },
    ]).onConflictDoNothing({ target: schema.products.id });

    console.log('✅ Seeding complete!');
    console.log('Demo Credentials (Password: password123):');
    console.log('- dev@teratur.id (Superadmin)');
    console.log('- demo-owner@teratur.id (Manager)');
    console.log('- demo-cashier@teratur.id (Cashier)');
    process.exit(0);
  } catch (err) {
    console.error('❌ Error during seeding:');
    console.error(util.inspect(err, { depth: null, colors: true }));
    process.exit(1);
  }
}

seed();
