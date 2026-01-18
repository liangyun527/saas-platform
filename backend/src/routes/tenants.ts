import express from 'express';
import TenantController from '../controllers/tenantController';
import { tenantMiddleware } from '../middleware/tenant';

const router = express.Router();

// Public routes (no authentication required)
router.post('/register', TenantController.register);
router.post('/verify-email', TenantController.verifyEmail);

// Protected routes (require authentication)
router.get('/:id', tenantMiddleware, TenantController.getTenant);
router.put('/:id', tenantMiddleware, TenantController.updateTenant);

export default router;