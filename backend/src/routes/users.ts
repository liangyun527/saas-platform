import express from 'express';
import UserController from '../controllers/userController';
import { authMiddleware } from '../middleware/auth';
import { tenantMiddleware } from '../middleware/tenant';

const router = express.Router();

// Public routes (no authentication required)
router.post('/login', UserController.login);

// Protected routes (require authentication)
router.get('/me', authMiddleware, tenantMiddleware, UserController.getProfile);
router.put('/profile', authMiddleware, tenantMiddleware, UserController.updateProfile);
router.put('/change-password', authMiddleware, tenantMiddleware, UserController.changePassword);

// Tenant user management routes (require authentication and belong to same tenant)
router.get('/', authMiddleware, tenantMiddleware, UserController.getAllUsers);

// Admin routes (require admin authentication)
router.post('/', authMiddleware, tenantMiddleware, UserController.createUser);
router.put('/:userId/status', authMiddleware, tenantMiddleware, UserController.updateUserStatus);
router.delete('/:userId', authMiddleware, tenantMiddleware, UserController.deleteUser);

export default router;