import request from 'supertest';
import app from '../src/server';
import { User } from '../src/models/User';
import { Tenant } from '../src/models/Tenant';

describe('Authentication API', () => {
  // Clean up test data after each test
  afterEach(async () => {
    // In a real test environment, you'd clean up test data here
    // await User.destroy({ where: { email: 'test@example.com' } });
  });

  describe('POST /api/v1/auth/login', () => {
    it('should return 400 when email or password is missing', async () => {
      const response = await request(app)
        .post('/api/v1/auth/login')
        .send({});
      
      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
    });

    it('should return 401 for invalid credentials', async () => {
      const response = await request(app)
        .post('/api/v1/auth/login')
        .send({
          email: 'nonexistent@example.com',
          password: 'wrongpassword'
        });
      
      expect(response.status).toBe(401);
      expect(response.body.success).toBe(false);
    });
  });
});

describe('Tenant Registration API', () => {
  describe('POST /api/v1/tenants/register', () => {
    it('should return 400 when required fields are missing', async () => {
      const response = await request(app)
        .post('/api/v1/tenants/register')
        .send({});
      
      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
    });

    it('should create a new tenant with valid data', async () => {
      const response = await request(app)
        .post('/api/v1/tenants/register')
        .send({
          name: 'Test Company',
          email: 'test@example.com',
          password: 'SecurePassword123!',
          subdomain: 'testcompany'
        });
      
      expect(response.status).toBe(201);
      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty('tenantId');
      expect(response.body.data).toHaveProperty('userId');
    });
  });
});

describe('Protected Routes', () => {
  let authToken: string;
  let testUserId: string;
  
  beforeAll(async () => {
    // Create a test user and get auth token
    const registerResponse = await request(app)
      .post('/api/v1/tenants/register')
      .send({
        name: 'Test Tenant',
        email: 'protest@example.com',
        password: 'SecurePassword123!',
        subdomain: 'protest'
      });
    
    if (registerResponse.body.success) {
      // Verify the tenant email
      await request(app)
        .post('/api/v1/tenants/verify-email')
        .send({ token: registerResponse.body.data.verificationToken });
      
      // Login to get token
      const loginResponse = await request(app)
        .post('/api/v1/auth/login')
        .send({
          email: 'protest@example.com',
          password: 'SecurePassword123!'
        });
      
      if (loginResponse.body.success) {
        authToken = loginResponse.body.data.token;
        testUserId = loginResponse.body.data.user.id;
      }
    }
  });

  describe('GET /api/v1/users/me', () => {
    it('should return user profile with valid token', async () => {
      const response = await request(app)
        .get('/api/v1/users/me')
        .set('Authorization', `Bearer ${authToken}`)
        .set('X-Tenant-ID', 'dummy-tenant-id'); // In real scenario, tenant ID would be determined
      
      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty('id');
      expect(response.body.data).toHaveProperty('email');
    });

    it('should return 401 without valid token', async () => {
      const response = await request(app)
        .get('/api/v1/users/me');
      
      expect(response.status).toBe(401);
    });
  });

  describe('PUT /api/v1/users/change-password', () => {
    it('should change password with valid credentials', async () => {
      const response = await request(app)
        .put('/api/v1/users/change-password')
        .set('Authorization', `Bearer ${authToken}`)
        .set('X-Tenant-ID', 'dummy-tenant-id')
        .send({
          currentPassword: 'SecurePassword123!',
          newPassword: 'NewSecurePassword456!'
        });
      
      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
    });
  });
});

describe('Health Check', () => {
  it('should return health status', async () => {
    const response = await request(app)
      .get('/health');
    
    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.message).toBe('Server is running');
  });
});