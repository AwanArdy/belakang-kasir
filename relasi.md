# Visualisasi Skema Database

Berikut adalah diagram Entity Relationship (ER) untuk database aplikasi Kasuir:

```mermaid
erDiagram
    categories ||--o{ products : "has"
    units ||--o{ products : "has"
    roles ||--o{ users : "assigned to"
    users ||--o{ audit_logs : "performs"
    users ||--o{ shifts : "manages"
    products ||--o{ recipes : "composed of"
    ingredients ||--o{ recipes : "used in"
    ingredients ||--o{ stock_logs : "tracked in"
    transactions ||--o{ transaction_items : "contains"
    products ||--o{ transaction_items : "included in"

    categories {
        varchar id PK
        uuid outlet_id
        varchar name
        timestamp updated_at
    }

    units {
        varchar id PK
        varchar name
        timestamp updated_at
    }

    products {
        varchar id PK
        uuid outlet_id
        varchar category_id FK
        varchar unit_id FK
        varchar name
        decimal selling_price
        decimal hpp
        varchar emoji
        timestamp updated_at
    }

    roles {
        varchar id PK
        jsonb permissions
        timestamp updated_at
    }

    users {
        uuid id PK
        uuid outlet_id
        varchar name
        varchar email
        text password
        varchar role_id FK
        timestamp updated_at
    }

    ingredients {
        varchar id PK
        uuid outlet_id
        varchar name
        varchar unit
        decimal stock
        decimal min_stock
        decimal avg_cost
        timestamp updated_at
    }

    recipes {
        varchar product_id FK
        varchar ingredient_id FK
        decimal quantity
        timestamp updated_at
    }

    audit_logs {
        uuid id PK
        uuid outlet_id
        uuid user_id FK
        text action
        text details
        varchar type
        timestamp created_at
    }

    transactions {
        varchar id PK
        uuid outlet_id
        uuid cashier_id
        uuid member_id
        decimal total_amount
        varchar payment_method
        timestamp created_at
        timestamp updated_at
    }

    transaction_items {
        uuid id PK
        varchar transaction_id FK
        varchar product_id FK
        decimal quantity
        decimal price_at_time
        decimal subtotal
    }

    shifts {
        varchar id PK
        uuid outlet_id
        uuid user_id FK
        timestamp start_time
        timestamp end_time
        decimal initial_cash
        decimal final_cash
        decimal expected_cash
        varchar status
        timestamp updated_at
    }

    stock_logs {
        uuid id PK
        uuid outlet_id
        varchar ingredient_id FK
        decimal change_amount
        varchar type
        varchar reference_id
        timestamp created_at
    }

    expenses {
        varchar id PK
        uuid outlet_id
        varchar name
        decimal amount
        varchar unit
        varchar category
        text description
        timestamp created_at
    }
```

### Penjelasan Singkat Relasi:
1.  **Produk & Kategori/Satuan:** Setiap produk memiliki satu kategori dan satu satuan (unit).
2.  **User & Role:** User memiliki role tertentu yang menentukan izin aksesnya.
3.  **Resep (Recipes):** Merupakan tabel penghubung (junction table) antara `products` dan `ingredients`, yang menentukan bahan apa saja yang digunakan untuk membuat sebuah produk.
4.  **Transaksi:** `transactions` mencatat data utama penjualan, sementara `transaction_items` mencatat detail item produk yang dibeli.
5.  **Log & Shift:** Sistem mencatat log audit (`audit_logs`) dan pergantian shift kasir (`shifts`) yang terikat pada user tertentu.
6.  **Stok:** Perubahan stok bahan baku dicatat secara historis di `stock_logs`.
7.  **Pengeluaran:** Tabel `expenses` berdiri sendiri untuk mencatat biaya operasional outlet.
