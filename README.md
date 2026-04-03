# 📊 Finance Data Processing and Access Control Backend

## 🚀 Overview
This project is a robust, well-structured backend system designed for a Finance Dashboard. It provides comprehensive management of users, secure Role-Based Access Control (RBAC), and handles financial records with summary-level analytics. Built with modularity and clean code principles, it ensures data integrity while fulfilling all core assignment requirements and optional enhancements.

## ✨ Key Features Implemented
- **User & Role Management**: Multi-tier access control (Admin, Analyst, Viewer).
- **Financial Records Tracking**: Full CRUD for financial entries.
- **Dashboard Analytics**: Aggregated summary APIs (Total Income, Expenses, Net Balance, Category Totals, Recent Activity).
- **Advanced Access Control**: Middleware-driven RBAC via decorators.
- **Robust Error Handling**: Centralized global error catching and structured custom \ApiError\ responses.
- **Authentication**: Secure JWTs automatically handled via HTTP-Only cookies.
- **Pagination & Search**: Retrieve records efficiently using \page\, \limit\, and case-insensitive \search\ queries.
- **Soft Delete Functionality**: Financial records are marked as deleted rather than dropped entirely, preserving an audit trail.
- **Rate Limiting**: Redis-backed API rate limiting to prevent endpoint abuse.
- **Data Persistence**: PostgreSQL via Docker mapped by Prisma ORM.
- **Testing**: TDD Unit checks utilizing Vitest.
- **API Documentation**: Interactive Swagger UI.

## 🛠️ Tech Stack
- **Runtime/Framework**: Node.js, Express.js
- **Database**: PostgreSQL (via Docker)
- **Cache**: Redis (via Docker, for Rate Limiting)
- **ORM**: Prisma
- **Security**: bcrypt, jsonwebtoken (JWT), express-rate-limit
- **Testing**: Vitest

## ⚙️ Getting Started

### Prerequisites
- Node.js (v18 or higher)
- Docker & Docker Compose (required for PostgreSQL & Redis)

### 1. Setup & Installation
Clone the repository and install the dependencies:
\\\ash
cd server
npm install
\\\

### 2. Environment Configuration
Create a \.env\ file in the \server\ directory and add the following:
\\\env
PORT=8000
CORS_ORIGIN=*
DATABASE_URL="postgresql://admin:adminpassword@localhost:5432/finance_db?schema=public"
REDIS_URL="redis://localhost:6379"
JWT_KEY="your_super_secret_jwt_key_here"
NODE_ENV="development"
\\\

### 3. Start Infrastructure (Database & Cache)
Spin up PostgreSQL and Redis using Docker:
\\\ash
docker compose up -d
\\\

### 4. Database Initialization & Seeding
Run Prisma migrations to create the schema, then seed the database with initial accounts and financial records:
\\\ash
npx prisma generate
npx prisma migrate dev
npm run seed
\\\

### 5. Run the Server
Start the development server:
\\\ash
npm run dev
\\\
The server will be running at **http://localhost:8000**.

## 🧪 Testing the Application
### Unit Tests
Run the Vitest test suite to verify module logic and functions:
\\\ash
npm run test
\\\

### Test Credentials (From Seed)
Use these credentials at the \/api/auth/login\ endpoint to receive a JWT cookie and explore RBAC constraints. Password for all is \password123\.

| Role | Email | Password | Capabilities |
|------|-------|----------|--------------|
| **ADMIN** | \dmin@test.com\ | \password123\ | Full management of users and CRUD records. |
| **ANALYST** | \nalyst@test.com\ | \password123\ | View dashboard and all financial records. Cannot modify. |
| **VIEWER** | \iewer@test.com\ | \password123\ | View dashboard summaries only. |

## 📖 API Documentation & Explanation

For an interactive UI testing playground, visit the Swagger Docs: 👉 **[http://localhost:8000/api-docs](http://localhost:8000/api-docs)**

### 1. Auth Endpoints (\/api/auth\)
- \POST /signup\ - Registers a new user.
- \POST /login\ - Authenticates a user and sets an HTTP-Only JWT cookie.
- \GET /user-info\ - Retrieves details for the currently authenticated user (requires JWT).
- \POST /logout\ - Clears the JWT session cookie.

### 2. User Endpoints (\/api/users\)
*Access clearly restricted to \ADMIN\.*
- \GET /\ - Fetches all users.
- \PUT /:id\ - Updates a user's role or status (e.g., suspending an account).

### 3. Financial Record Endpoints (\/api/records\)
*Read access allowed for \ADMIN\ or \ANALYST\. Create/Update/Delete strictly restricted to \ADMIN\.*
- \GET /\ - Retrieves records. Supports query params:
  - \page\ & \limit\ for automated pagination.
  - \search\ for case-insensitive note/category matching.
  - \startDate\ & \endDate\ for timeframe filtering.
  - \	ype\ & \category\ for specific group filtering.
- \GET /:id\ - Retrieves a specific record.
- \POST /\ - Creates a new financial record. Automatically linked to the authenticated user ID.
- \PUT /:id\ - Updates an existing record. 
- \DELETE /:id\ - Soft deletes a record (toggles \isDeleted\ to true instead of removing the row).

### 4. Dashboard Endpoints (\/api/dashboard\)
*Broad access allowed by \ADMIN\, \ANALYST\, and \VIEWER\.*
- \GET /\ - Retrieves summary analytics by accumulating non-deleted data dynamically:
  - \	otalIncome\ & \	otalExpenses\
  - \
etBalance\
  - \categoryTotals\ (aggregated amounts grouped cleanly by category & transaction type)
  - \ecentActivity\ (Fetches the 5 most recent transactions)

## 🏗️ Project Architecture
\\\	ext
server/
├── controllers/       # Contains pure business logic for each route module
├── middlewares/       # JWT verification, RBAC guards, Redis Rate Limiting
├── prisma/            # Schema definition and database seed scripts
├── routes/            # Express route declarations (Separation of Concerns)
├── tests/             # Vitest test suites
├── utils/             # Helper classes (e.g., custom ApiError mapping)
├── index.js           # Application entry point & middleware bindings
├── docker-compose.yml # PostgreSQL and Redis infrastructure configs
└── swagger.json       # OpenAPI specifications for Swagger UI
\\\

## 🧠 Assumptions Made
1. **Float for Currency**: Financial amounts are stored as \Float\ in the database. In a massive production-grade banking system, \Decimal\ or storing values as absolute integers (e.g., cents) is preferred to avoid floating-point math errors. \Float\ was chosen here for simplicity to strictly map JavaScript numbers matching the assignment's scope.
2. **Single Currency**: Assumed a single currency is used globally across the dashboard calculations.
3. **Soft Deletion**: Assumed keeping historical financial data is crucial. Therefore, an \isDeleted\ flag is used inside Controllers instead of permanent \DELETE\ SQL operations to safeguard the audit trail.
4. **Active User Status**: Added an \isActive\ flag for Users, allowing Admins to suspend accounts rather than permanently deleting users who might have tied historical financial audit logs.

## ⚖️ Tradeoffs Considered
1. **JWT in HTTP-Only Cookies vs. Authorization Headers**:
   - *Decision*: HTTP-Only Cookies.
   - *Tradeoff*: Protects the application completely against Cross-Site Scripting (XSS) since client browser JavaScript cannot read the token, at the minor expense of needing stricter CORS handling and CSRF (Cross-Site Request Forgery) architecture in the theoretical Production UI boundary.
2. **Prisma ORM vs. Raw SQL Query Builder**:
   - *Decision*: Prisma ORM + PostgreSQL.
   - *Tradeoff*: Adds a slight performance and dependency overhead compared to writing raw SQL \pg\ queries string-by-string. However, it overwhelmingly pays off through unmatched developer experience, robust database typing, bulletproof automated migrations, schema visibility (via Prisma Studio), and rapid iteration speeds.
3. **Redis vs. Standard Memory Rate Limiting**:
   - *Decision*: Redis (\express-rate-limit\ paired with \ate-limit-redis\).
   - *Tradeoff*: Requires booting and mapping an extra Docker container (Redis), but structurally ensures that the API rate limit scales perfectly if the Node.js backend were to be horizontally scaled across multiple cloud instances (unlike standard memory stores which are isolated to a single Node process).
