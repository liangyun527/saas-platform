# SaaS Backend API Documentation

This is the backend for a multi-tenant SaaS platform built with Node.js, Express, and TypeScript.

## Tech Stack

- Node.js
- Express
- TypeScript
- PostgreSQL (via Sequelize ORM)
- JWT for authentication
- Bcrypt for password hashing

## Features

- Multi-tenant architecture with data isolation
- User authentication and authorization
- Tenant registration and management
- User management
- Admin dashboard APIs
- Role-based access control (admin/user)

## API Endpoints

### Authentication

#### POST /api/v1/auth/login
Login user and receive JWT token

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "securePassword123"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Login successful.",
  "data": {
    "token": "jwt_token_here",
    "user": {
      "id": "user_id",
      "email": "user@example.com",
      "firstName": "John",
      "lastName": "Doe",
      "role": "user",
      "tenantId": "tenant_id"
    }
  }
}
```

### Tenants

#### POST /api/v1/tenants/register
Register a new tenant with an initial admin user

**Request Body:**
```json
{
  "name": "Company Name",
  "email": "admin@example.com",
  "phone": "+1234567890",
  "password": "SecurePass123!",
  "subdomain": "company"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Tenant created successfully...",
  "data": {
    "tenantId": "tenant_id",
    "userId": "user_id",
    "verificationToken": "verification_token"
  }
}
```

#### POST /api/v1/tenants/verify-email
Verify tenant email using token

**Request Body:**
```json
{
  "token": "verification_token"
}
```

### Users

#### GET /api/v1/users/me
Get current user profile (requires authentication)

**Headers:**
```
Authorization: Bearer {token}
X-Tenant-ID: {tenant_id}
```

#### PUT /api/v1/users/profile
Update user profile (requires authentication)

**Headers:**
```
Authorization: Bearer {token}
X-Tenant-ID: {tenant_id}
```

**Request Body:**
```json
{
  "firstName": "John",
  "lastName": "Doe"
}
```

#### PUT /api/v1/users/change-password
Change user password (requires authentication)

**Headers:**
```
Authorization: Bearer {token}
X-Tenant-ID: {tenant_id}
```

**Request Body:**
```json
{
  "currentPassword": "oldPassword123!",
  "newPassword": "newPassword123!"
}
```

### Admin APIs

#### GET /api/v1/admin/tenants
Get all tenants (admin only)

**Headers:**
```
Authorization: Bearer {token}
```

#### GET /api/v1/admin/users
Get all users (admin only)

**Headers:**
```
Authorization: Bearer {token}
```

#### PUT /api/v1/admin/tenants/{id}/status
Update tenant status (admin only)

**Headers:**
```
Authorization: Bearer {token}
```

**Request Body:**
```json
{
  "status": "active"
}
```

## Environment Variables

Create a `.env` file in the root of the backend directory:

```env
# Application
PORT=3001
NODE_ENV=development

# Database
DB_HOST=localhost
DB_PORT=5432
DB_NAME=saas_platform
DB_USER=postgres
DB_PASSWORD=your_password

# JWT
JWT_SECRET=your_jwt_secret_key
JWT_EXPIRES_IN=24h

# Redis
REDIS_URL=redis://localhost:6379

# Email
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your_email@gmail.com
EMAIL_PASS=your_app_password
```

## Running the Application

1. Install dependencies:
```bash
npm install
```

2. Set up environment variables (see above)

3. Run the application:
```bash
npm run dev
```

The server will start on `http://localhost:3001`

## Database Setup

This application uses PostgreSQL with Sequelize ORM. Make sure you have PostgreSQL installed and running, then update the database configuration in your `.env` file.

Run migrations to create tables:
```bash
# This would be done with sequelize-cli
npx sequelize-cli db:migrate
```