# SaaS Backend

Backend for multi-tenant SaaS platform built with Node.js, TypeScript, and PostgreSQL.

## Overview

This is a complete backend implementation for a multi-tenant SaaS platform. It includes:

- Multi-tenant architecture with data isolation
- User authentication and authorization
- Tenant registration and management
- User management
- Admin dashboard APIs
- Role-based access control (admin/user)
- Secure password handling
- JWT-based authentication

## Tech Stack

- **Runtime**: Node.js
- **Framework**: Express.js
- **Language**: TypeScript
- **Database**: PostgreSQL (with Sequelize ORM)
- **Authentication**: JWT (JSON Web Tokens)
- **Password Hashing**: bcrypt
- **Validation**: Built-in validation
- **Testing**: Jest and Supertest

## Project Structure

```
backend/
├── src/
│   ├── controllers/     # Request handlers
│   ├── models/          # Database models
│   ├── routes/          # API routes
│   ├── services/        # Business logic
│   ├── middleware/      # Custom middleware
│   ├── utils/           # Utility functions
│   ├── config/          # Configuration files
│   └── server.ts        # Main server file
├── __tests__/           # Test files
├── .env                 # Environment variables
├── package.json         # Dependencies and scripts
├── tsconfig.json        # TypeScript configuration
└── API_DOCS.md          # API documentation
```

## Prerequisites

- Node.js (v14 or higher)
- PostgreSQL database
- Redis server (optional, for session storage)

## Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd backend
```

2. Install dependencies:
```bash
npm install
```

3. Create a `.env` file in the root directory with the following content:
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

4. Set up your PostgreSQL database and update the database credentials in the `.env` file.

## Running the Application

### Development Mode
```bash
npm run dev
```

### Production Mode
```bash
npm run build
npm start
```

The server will start on `http://localhost:3001`

## API Endpoints

### Authentication

- `POST /api/v1/auth/login` - User login

### Tenants

- `POST /api/v1/tenants/register` - Register a new tenant
- `POST /api/v1/tenants/verify-email` - Verify tenant email
- `GET /api/v1/tenants/:id` - Get tenant details (requires auth)
- `PUT /api/v1/tenants/:id` - Update tenant details (requires auth)

### Users

- `GET /api/v1/users/me` - Get current user profile (requires auth)
- `PUT /api/v1/users/profile` - Update user profile (requires auth)
- `PUT /api/v1/users/change-password` - Change password (requires auth)
- `GET /api/v1/users/` - Get all users in tenant (requires auth)

### Admin

- `GET /api/v1/admin/tenants` - Get all tenants (admin only)
- `GET /api/v1/admin/users` - Get all users (admin only)
- `GET /api/v1/admin/stats` - Get platform statistics (admin only)
- `PUT /api/v1/admin/tenants/:id/status` - Update tenant status (admin only)
- `PUT /api/v1/admin/users/:id/status` - Update user status (admin only)

## Running Tests

```bash
npm test
```

## Key Features

### Multi-tenancy
- Each tenant has isolated data space
- Tenant identification via subdomain or header
- Automatic tenant validation in requests

### Security
- Passwords are hashed with bcrypt
- JWT tokens for authentication
- Input validation and sanitization
- Rate limiting to prevent abuse
- Protection against common vulnerabilities (XSS, CSRF, etc.)

### Scalability
- Modular architecture
- Separation of concerns
- Efficient database queries
- Proper indexing

## Database Models

### Tenant
- id (UUID)
- name (string)
- email (string, unique)
- phone (string)
- subdomain (string, unique)
- status (enum: active, inactive, suspended)
- verificationToken (string)
- verified (boolean)

### User
- id (UUID)
- tenantId (UUID, foreign key)
- email (string, unique)
- password (string)
- firstName (string)
- lastName (string)
- role (enum: admin, user)
- status (enum: active, inactive, suspended)
- lastLoginAt (date)

## Environment Variables

- `PORT`: Port number for the server (default: 3001)
- `NODE_ENV`: Environment mode (development/production)
- `DB_HOST`: Database host
- `DB_PORT`: Database port
- `DB_NAME`: Database name
- `DB_USER`: Database user
- `DB_PASSWORD`: Database password
- `JWT_SECRET`: Secret key for JWT signing
- `JWT_EXPIRES_IN`: JWT expiration time

## Error Handling

All API responses follow this format:
```json
{
  "success": true/false,
  "message": "Description of the result",
  "data": { /* optional data */ },
  "timestamp": "ISO date string"
}
```

## Deployment

For production deployment:

1. Set `NODE_ENV=production` in your environment
2. Use a process manager like PM2
3. Set up a reverse proxy (nginx)
4. Configure SSL certificates
5. Set up database backups
6. Monitor application logs

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

MIT License