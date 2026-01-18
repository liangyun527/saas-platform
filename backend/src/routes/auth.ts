import express from 'express';
import UserController from '../controllers/userController';

const router = express.Router();

// Login route
router.post('/login', UserController.login);

export default router;