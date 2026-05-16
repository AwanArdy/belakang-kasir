# Panduan Integrasi API Backend (NestJS) untuk Frontend

Dokumen ini berisi informasi teknis bagi tim Frontend untuk berinteraksi dengan API backend yang baru direfaktor menggunakan NestJS.

## Informasi Umum

- **Base URL**: `http://localhost:3001` (Default)
- **Format Data**: JSON
- **Header Wajib**: 
  - `Content-Type: application/json`
  - `Authorization: Bearer <TOKEN>` (Untuk endpoint yang terproteksi)

---

## 1. Autentikasi (`/auth`)

### Login
- **Endpoint**: `POST /auth/login`
- **Request Body**:
  ```json
  {
    "email": "user@test.com",
    "password": "password123"
  }
  ```
- **Response Success (200)**:
  ```json
  {
    "user": {
      "id": "uuid",
      "name": "User Name",
      "role": "admin|manager|cashier",
      "outlet_id": "uuid"
    },
    "token": "JWT_TOKEN_HERE"
  }
  ```

### Register
- **Endpoint**: `POST /auth/register`
- **Request Body**:
  ```json
  {
    "name": "User Name",
    "email": "user@test.com",
    "password": "password123",
    "role_id": "manager",
    "outlet_id": "uuid"
  }
  ```

---

## 2. Produk (`/products`) - *Cached*
*Endpoint ini memiliki caching selama 60 detik.*

- **GET /products**: Mengambil semua produk berdasarkan `outlet_id` user.
- **POST /products**: Menambah produk baru.
- **PUT /products/:id**: Memperbarui data produk.
- **DELETE /products/:id**: Menghapus produk.

**Request Body (POST/PUT)**:
```json
{
  "id": "p-001",
  "name": "Kopi Susu",
  "category_id": "cat-01",
  "unit_id": "pcs",
  "selling_price": 15000,
  "hpp": 10000,
  "emoji": "☕"
}
```

---

## 3. Inventaris (`/inventory`)

- **GET /inventory/categories**: Daftar kategori.
- **POST /inventory/categories**: Tambah kategori (`id`, `name`).
- **GET /inventory/units**: Daftar satuan.
- **GET /inventory/ingredients**: Daftar bahan baku (`id`, `name`, `unit`, `stock`, `min_stock`, `avg_cost`).
- **POST /inventory/ingredients**: Tambah bahan baku.
- **POST /inventory/recipes**: Tambah resep (`product_id`, `ingredient_id`, `quantity`).

---

## 4. Sinkronisasi (`/sync`)

### Pull (Server -> Local)
- **GET /sync/pull?last_sync=ISO_DATE_STRING**

### Push (Local -> Server)
- **POST /sync/push**
- **Request Body**:
  ```json
  {
    "transactions": [...],
    "shifts": [...],
    "stock_logs": [...]
  }
  ```

---

## 5. Laporan (`/reports`) - *Cached & Restricted*

- **GET /reports/sales-summary?startDate=YYYY-MM-DD&endDate=YYYY-MM-DD**
- **Response**: `[{"outlet_id": "...", "total_sales": "...", "transaction_count": "..."}]`

---

## Catatan Penting untuk Frontend

1.  **Snake Case**: Backend sekarang menggunakan `snake_case` untuk semua request body dan response API agar konsisten dengan database dan mempercepat proses integrasi.
2.  **Error Handling**: Backend akan mengembalikan status code standar (400, 401, 403, 500).
3.  **Caching**: Endpoint pada `Reports` dan `Products` menggunakan cache selama 1 menit.
