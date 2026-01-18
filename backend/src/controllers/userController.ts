import { Request, Response } from 'express';
import UserService from '../services/userService';
import { User } from '../models/User';

/**
 * Controller for user-related operations
 */
class UserController {
  /**
   * User login
   */
  static async login(req: Request, res: Response) {
    try {
      const { email, password } = req.body;

      // Validation
      if (!email || !password) {
        return res.status(400).json({
          success: false,
          message: 'Email and password are required.'
        });
      }

      const result = await UserService.login({ email, password });

      if (result.success && result.data) {
        return res.status(200).json({
          success: true,
          message: result.message,
          data: result.data,
          timestamp: new Date().toISOString()
        });
      } else {
        return res.status(401).json({
          success: false,
          message: result.message,
          timestamp: new Date().toISOString()
        });
      }
    } catch (error: any) {
      console.error('Error during login:', error);
      return res.status(500).json({
        success: false,
        message: 'Internal server error during login.',
        ...(process.env.NODE_ENV === 'development' && { stack: error.stack })
      });
    }
  }

  /**
   * Update user profile
   */
  static async updateProfile(req: Request, res: Response) {
    try {
      const userId = req.user?.id;
      const { firstName, lastName, phone } = req.body;

      if (!userId) {
        return res.status(401).json({
          success: false,
          message: 'User not authenticated.'
        });
      }

      // Validation: Allow only certain fields to be updated
      const updateData: { firstName?: string; lastName?: string; phone?: string } = {};
      if (firstName !== undefined) updateData.firstName = firstName;
      if (lastName !== undefined) updateData.lastName = lastName;
      if (phone !== undefined) updateData.phone = phone;

      const result = await UserService.updateUser(userId, updateData);

      if (result.success) {
        return res.status(200).json({
          success: true,
          message: result.message,
          data: result.data,
          timestamp: new Date().toISOString()
        });
      } else {
        return res.status(400).json({
          success: false,
          message: result.message,
          timestamp: new Date().toISOString()
        });
      }
    } catch (error: any) {
      console.error('Error updating user profile:', error);
      return res.status(500).json({
        success: false,
        message: 'Internal server error while updating profile.',
        ...(process.env.NODE_ENV === 'development' && { stack: error.stack })
      });
    }
  }

  /**
   * Change user password
   */
  static async changePassword(req: Request, res: Response) {
    try {
      const userId = req.user?.id;
      const { currentPassword, newPassword } = req.body;

      if (!userId) {
        return res.status(401).json({
          success: false,
          message: 'User not authenticated.'
        });
      }

      if (!currentPassword || !newPassword) {
        return res.status(400).json({
          success: false,
          message: 'Current password and new password are required.'
        });
      }

      const result = await UserService.changePassword(userId, currentPassword, newPassword);

      if (result.success) {
        return res.status(200).json({
          success: true,
          message: result.message,
          timestamp: new Date().toISOString()
        });
      } else {
        return res.status(400).json({
          success: false,
          message: result.message,
          timestamp: new Date().toISOString()
        });
      }
    } catch (error: any) {
      console.error('Error changing password:', error);
      return res.status(500).json({
        success: false,
        message: 'Internal server error while changing password.',
        ...(process.env.NODE_ENV === 'development' && { stack: error.stack })
      });
    }
  }

  /**
   * Get current user's profile
   */
  static async getProfile(req: Request, res: Response) {
    try {
      const userId = req.user?.id;

      if (!userId) {
        return res.status(401).json({
          success: false,
          message: 'User not authenticated.'
        });
      }

      const result = await UserService.getUserById(userId);

      if (result.success) {
        return res.status(200).json({
          success: true,
          data: result.data,
          timestamp: new Date().toISOString()
        });
      } else {
        return res.status(404).json({
          success: false,
          message: result.message,
          timestamp: new Date().toISOString()
        });
      }
    } catch (error: any) {
      console.error('Error getting user profile:', error);
      return res.status(500).json({
        success: false,
        message: 'Internal server error while fetching profile.',
        ...(process.env.NODE_ENV === 'development' && { stack: error.stack })
      });
    }
  }

  /**
   * Get all users for the current tenant
   */
  static async getAllUsers(req: Request, res: Response) {
    try {
      const tenantId = req.user?.tenantId;

      if (!tenantId) {
        return res.status(401).json({
          success: false,
          message: 'User not authenticated.'
        });
      }

      // Pagination parameters
      const page = parseInt(req.query.page as string) || 1;
      const size = parseInt(req.query.size as string) || 10;

      const result = await UserService.getUsersByTenant(tenantId, page, size);

      if (result.success) {
        return res.status(200).json({
          success: true,
          data: result.data,
          timestamp: new Date().toISOString()
        });
      } else {
        return res.status(400).json({
          success: false,
          message: result.message,
          timestamp: new Date().toISOString()
        });
      }
    } catch (error: any) {
      console.error('Error getting users:', error);
      return res.status(500).json({
        success: false,
        message: 'Internal server error while fetching users.',
        ...(process.env.NODE_ENV === 'development' && { stack: error.stack })
      });
    }
  }

  /**
   * Create a new user (admin only)
   */
  static async createUser(req: Request, res: Response) {
    try {
      // Check if user is admin
      if (!req.user || req.user.role !== 'admin') {
        return res.status(403).json({
          success: false,
          message: 'Access denied. Admin role required.'
        });
      }

      const { email, password, firstName, lastName, role } = req.body;

      if (!email || !password) {
        return res.status(400).json({
          success: false,
          message: 'Email and password are required.'
        });
      }

      // Use the current user's tenantId to ensure data isolation
      const tenantId = req.user.tenantId;

      const result = await UserService.createUser({
        tenantId,
        email,
        password,
        firstName,
        lastName,
        role
      });

      if (result.success) {
        return res.status(201).json({
          success: true,
          message: result.message,
          data: result.data,
          timestamp: new Date().toISOString()
        });
      } else {
        return res.status(400).json({
          success: false,
          message: result.message,
          timestamp: new Date().toISOString()
        });
      }
    } catch (error: any) {
      console.error('Error creating user:', error);
      return res.status(500).json({
        success: false,
        message: 'Internal server error while creating user.',
        ...(process.env.NODE_ENV === 'development' && { stack: error.stack })
      });
    }
  }

  /**
   * Update user status (admin only)
   */
  static async updateUserStatus(req: Request, res: Response) {
    try {
      // Check if user is admin
      if (!req.user || req.user.role !== 'admin') {
        return res.status(403).json({
          success: false,
          message: 'Access denied. Admin role required.'
        });
      }

      const { userId } = req.params;
      const { status } = req.body;

      if (!userId || !status) {
        return res.status(400).json({
          success: false,
          message: 'User ID and status are required.'
        });
      }

      if (!['active', 'inactive', 'suspended'].includes(status)) {
        return res.status(400).json({
          success: false,
          message: 'Invalid status. Must be one of: active, inactive, suspended.'
        });
      }

      const result = await UserService.updateUserStatus(userId, status);

      if (result.success) {
        return res.status(200).json({
          success: true,
          message: result.message,
          data: result.data,
          timestamp: new Date().toISOString()
        });
      } else {
        return res.status(400).json({
          success: false,
          message: result.message,
          timestamp: new Date().toISOString()
        });
      }
    } catch (error: any) {
      console.error('Error updating user status:', error);
      return res.status(500).json({
        success: false,
        message: 'Internal server error while updating user status.',
        ...(process.env.NODE_ENV === 'development' && { stack: error.stack })
      });
    }
  }

  /**
   * Delete user (admin only)
   */
  static async deleteUser(req: Request, res: Response) {
    try {
      // Check if user is admin
      if (!req.user || req.user.role !== 'admin') {
        return res.status(403).json({
          success: false,
          message: 'Access denied. Admin role required.'
        });
      }

      const { userId } = req.params;

      if (!userId) {
        return res.status(400).json({
          success: false,
          message: 'User ID is required.'
        });
      }

      const result = await UserService.deleteUser(userId);

      if (result.success) {
        return res.status(200).json({
          success: true,
          message: result.message,
          timestamp: new Date().toISOString()
        });
      } else {
        return res.status(400).json({
          success: false,
          message: result.message,
          timestamp: new Date().toISOString()
        });
      }
    } catch (error: any) {
      console.error('Error deleting user:', error);
      return res.status(500).json({
        success: false,
        message: 'Internal server error while deleting user.',
        ...(process.env.NODE_ENV === 'development' && { stack: error.stack })
      });
    }
  }
}

export default UserController;