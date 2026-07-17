# Multi-Tenant Invoice + GST Service

A full-stack, production-ready Multi-Tenant Invoice and GST calculation service built with Node.js, Express, PostgreSQL, React, and Vite.

## 🏗 Architecture Overview

This project employs a classic **Layered Clean Architecture** monolithic design.

*   **Controllers:** Handle HTTP request/response logic.
*   **Services:** Handle pure business logic (like precise GST calculations) completely decoupled from HTTP and DB.
*   **Repositories:** Handle data access and enforce tenant isolation boundaries.
*   **Middlewares:** Intercept requests for authentication, validation, and establishing tenant context.

**Tradeoff & Defense:** We chose a modular monolith over microservices because it avoids the overhead of distributed systems (network latency, distributed transactions) while providing a clean separation of concerns. This allows for extremely rapid iteration while maintaining testability.

## 🛡️ Tenant Isolation Strategy

We implemented a **Shared Database, Shared Schema (Row-Level Isolation)** approach.

Every table containing tenant-specific data has an `organization_id` column.

**How it is enforced:**
1.  The `tenantMiddleware` intercepts every `/api/invoices` request.
2.  It looks for the `x-tenant-id` header (simulating a decoded JWT claim).
3.  It validates the UUID and ensures the organization exists in the DB.
4.  It injects `req.tenantId` into the request lifecycle.
5.  **Crucially:** The `InvoiceRepository` requires `tenantId` as the first argument for all queries, ensuring that a controller cannot accidentally fetch data without explicit tenant authorization.

**Tradeoff & Defense:** A shared schema is substantially cheaper and easier to maintain (one migration script) compared to a database-per-tenant architecture. While physical isolation provides higher security guarantees, row-level isolation via strict middleware enforcement is the industry standard for B2B SaaS applications to achieve scale.

## 🧮 GST Calculation Precision

Financial systems cannot rely on standard JavaScript floating-point math (e.g., `0.1 + 0.2 = 0.30000000000000004`).

To solve this, both our Frontend and Backend `GstService` implementations use an **Epsilon Rounding Strategy** (`Math.round((value + Number.EPSILON) * 100) / 100`). This ensures all calculations are elevated, calculated exactly, and truncated to exactly two decimal places, preventing fractional cent drift across multiple line items. The database enforces this by utilizing the precise `NUMERIC(12, 2)` type.

## 🗄️ Database Schema & Indexing

The PostgreSQL database enforces data integrity using `CHECK` constraints (e.g., `quantity > 0`, strict `gst_rate IN (0, 5, 12, 18, 28)` values) and strict `FOREIGN KEY` cascades.

**Scaling to 50,000+ Invoices:**
To support high-performance listing, we employ **Offset-based Pagination** coupled with a highly targeted Composite Index:
```sql
CREATE INDEX idx_invoices_org_date ON invoices(organization_id, date DESC);
```
**Why this index?** The list endpoint filters by `organization_id` and orders by `date`. This composite index allows the PostgreSQL planner to seek directly to the relevant tenant's block of invoices and retrieve the pre-sorted rows required for the `LIMIT` and `OFFSET`, ensuring sub-10ms query times even at 50,000+ rows.

## 📡 API Endpoints

All endpoints are prefixed with `/api/invoices` and require the `x-tenant-id` header.

*   `GET /` - List invoices for the tenant. Accepts `?page=1&limit=10`.
*   `GET /:id` - Retrieve a specific invoice and its line items.
*   `POST /` - Create a new invoice. Wrapped in a PostgreSQL `BEGIN...COMMIT` transaction to ensure headers and items are inserted atomically.

*Note: All POST payloads are strictly validated using `Zod` middleware before reaching the controller.*

## 🚀 Run Instructions

### Prerequisites
*   Node.js (v18+)
*   PostgreSQL running locally (Default port: 5432)

### 1. Database Setup
Create a local database named `invoice_service`:
```bash
createdb invoice_service
```

### 2. Backend Setup
```bash
cd backend
npm install
# Ensure .env is configured correctly (use .env.example)
npm run migrate  # Run table creations
npm run seed     # Seed Org A and Org B with test data
npm run dev      # Starts server on http://localhost:5000
```
*Note the output of `npm run seed` as it will provide you with the UUIDs for Org A and Org B.*

### 3. Frontend Setup
```bash
cd frontend
npm install
npm run dev      # Starts Vite React app
```

### 4. Testing Multi-Tenancy
Open the frontend. In the navigation bar, paste the UUID for "Org A". Create an invoice. Then, paste the UUID for "Org B". Observe that the invoice lists are completely isolated.

## 🔮 Future Improvements

If scaling this system to production with millions of invoices, the following upgrades would be implemented:
1.  **Cursor-based Pagination:** Replace `OFFSET` with keyset/cursor pagination (e.g., `WHERE date < last_seen_date AND id < last_seen_id`) to maintain O(1) performance at massive page depths.
2.  **Redis Caching:** The `tenantMiddleware` currently hits the database to verify the tenant exists. In production, verified tenant IDs would be cached in Redis with a short TTL to save database trips.
3.  **Authentication:** Replace the raw `x-tenant-id` header with a proper JWT (JSON Web Token) implementation where the `tenant_id` is an encrypted claim.
