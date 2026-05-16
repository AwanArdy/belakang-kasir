# Project Architecture: NestJS + Drizzle ORM

This document explains the new modular structure of the backend after the refactor to NestJS.

## Folder Structure Overview

```text
src/
├── main.ts                 # Application entry point
├── app.module.ts           # Root module gathering all features
├── audit-logs/             # Module for tracking system actions
├── auth/                   # Authentication & Authorization (JWT/Passport)
├── common/                 # Shared utilities, decorators, and guards
├── database/               # Drizzle schema, connection, and seeding
├── expenses/               # Expense tracking module
├── inventory/              # Categories, Units, Ingredients, and Recipes
├── products/               # Product management module
├── reports/                # Sales and inventory reporting
└── sync/                   # Data synchronization (Central <-> Local)
```

## Module Components

Each feature folder (e.g., `src/products/`) follows the standard NestJS pattern:

1.  **`*.module.ts`**: The glue that binds controllers, services, and database providers together.
2.  **`*.controller.ts`**: Defines HTTP routes and handles incoming requests.
3.  **`*.service.ts`**: Contains business logic and database interactions using Drizzle.
4.  **`dto/`**: Data Transfer Objects for validating incoming request bodies using `class-validator`.

## Core Technologies

-   **Framework**: [NestJS](https://nestjs.com/) (Modular, TypeScript-first).
-   **ORM**: [Drizzle ORM](https://orm.drizzle.team/) with `node-postgres`.
-   **Database**: PostgreSQL.
-   **Auth**: JWT (JSON Web Tokens) with `@nestjs/passport`.
-   **Validation**: `class-validator` and `class-transformer`.

## Database Integration

The database is managed via a global `DatabaseModule` in `src/database/`.

-   **Schema**: Located at `src/database/schema.ts`.
-   **Migration/Push**: Managed by `drizzle-kit`.
-   **Injection**: Inject the database instance using `@Inject(DRIZZLE)` in your services.

## Available Scripts

-   `npm run dev`: Start the server in watch mode for development.
-   `npm run build`: Compile the project to the `dist/` folder.
-   `npm run start`: Run the compiled production build.
-   `npm run central:seed`: Seed the database with demo data (Uses `src/database/seed.ts`).
-   `npm run central:push`: Push schema changes directly to the PostgreSQL database.
-   `npm run central:generate`: Generate SQL migration files based on schema changes.

## Global Features

-   **Pipes**: `ValidationPipe` is enabled globally to enforce type safety and validation rules defined in DTOs.
-   **CORS**: Configured in `main.ts` to allow cross-origin requests from the frontend.
-   **Guards**:
    -   `JwtAuthGuard`: Protects routes requiring a valid token.
    -   `RolesGuard`: Restricts access based on user roles (`admin`, `manager`, `cashier`).
