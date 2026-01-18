import express from 'express';
import AdminController from '../controllers/adminController';
import { adminMiddleware } from '../middleware/auth';

const router = express.Router();

// Admin routes (require admin authentication)
router.get('/tenants', adminMiddleware, AdminController.getAllTenants);
router.get('/users', adminMiddleware, AdminController.getAllUsers);
router.get('/stats', adminMiddleware, AdminController.getTenantStats);
router.put('/tenants/:id/status', adminMiddleware, AdminController.updateTenantStatus);
router.put('/users/:id/status', adminMiddleware, AdminController.updateUserStatus);

export default router;