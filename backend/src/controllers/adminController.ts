import { Request, Response } from 'express';
import { Op } from 'sequelize';
import { Tenant } from '../models/Tenant';
import { User } from '../models/User';
import TenantController from '../controllers/tenantController';
import UserController from '../controllers/userController';
import { adminMiddleware } from '../middleware/auth';

/**
 * Controller for admin-related operations
 */
class AdminController {
  /**
   * Get all tenants with pagination
   */
  static async getAllTenants(req: Request, res: Response) {
    try {
      // This requires admin privileges, which is checked by the middleware in the route
      // Pagination parameters
      const page = parseInt(req.query.page as string) || 1;
      const size = parseInt(req.query.size as string) || 10;
      const offset = (page - 1) * size;

      // Optional filters
      const status = req.query.status as string | undefined;
      const search = req.query.search as string | undefined;

      // Build where clause
      const whereClause: any = {};
      if (status) {
        whereClause.status = status;
      }
      
      if (search) {
        whereClause[Op.or] = [
          { name: { [Op.iLike]: `%${search}%` } },
          { email: { [Op.iLike]: `%${search}%` } },
          { subdomain: { [Op.iLike]: `%${search}%` } }
        ];
      }

      // Get tenants with pagination
      const { count, rows } = await Tenant.findAndCountAll({
        where: whereClause,
        attributes: ['id', 'name', 'email', 'phone', 'subdomain', 'status', 'verified', 'createdAt'],
        limit: size,
        offset: offset,
        order: [['createdAt', 'DESC']]
      });

      return res.status(200).json({
        success: true,
        data: {
          tenants: rows,
          pagination: {
            page,
            size,
            total: count,
            pages: Math.ceil(count / size)
          }
        },
        timestamp: new Date().toISOString()
      });
    } catch (error: any) {
      console.error('Error getting all tenants:', error);
      return res.status(500).json({
        success: false,
        message: 'Internal server error while fetching tenants.',
        ...(process.env.NODE_ENV === 'development' && { stack: error.stack })
      });
    }
  }

  /**
   * Get all users with pagination and filtering
   */
  static async getAllUsers(req: Request, res: Response) {
    try {
      // This requires admin privileges, which is checked by the middleware in the route
      // Pagination parameters
      const page = parseInt(req.query.page as string) || 1;
      const size = parseInt(req.query.size as string) || 10;
      const offset = (page - 1) * size;

      // Optional filters
      const status = req.query.status as string | undefined;
      const role = req.query.role as string | undefined;
      const tenantId = req.query.tenantId as string | undefined;
      const search = req.query.search as string | undefined;

      // Build where clause
      const whereClause: any = {};
      if (status) {
        whereClause.status = status;
      }
      if (role) {
        whereClause.role = role;
      }
      if (tenantId) {
        whereClause.tenantId = tenantId;
      }
      
      if (search) {
        whereClause[Op.or] = [
          { email: { [Op.iLike]: `%${search}%` } },
          { firstName: { [Op.iLike]: `%${search}%` } },
          { lastName: { [Op.iLike]: `%${search}%` } }
        ];
      }

      // Get users with pagination
      const { count, rows } = await User.findAndCountAll({
        where: whereClause,
        attributes: ['id', 'email', 'firstName', 'lastName', 'role', 'status', 'tenantId', 'createdAt'],
        limit: size,
        offset: offset,
        order: [['createdAt', 'DESC']],
        include: [{
          model: Tenant,
          as: 'tenant',
          attributes: ['name', 'subdomain']
        }]
      });

      return res.status(200).json({
        success: true,
        data: {
          users: rows,
          pagination: {
            page,
            size,
            total: count,
            pages: Math.ceil(count / size)
          }
        },
        timestamp: new Date().toISOString()
      });
    } catch (error: any) {
      console.error('Error getting all users:', error);
      return res.status(500).json({
        success: false,
        message: 'Internal server error while fetching users.',
        ...(process.env.NODE_ENV === 'development' && { stack: error.stack })
      });
    }
  }

  /**
   * Get tenant statistics
   */
  static async getTenantStats(req: Request, res: Response) {
    try {
      // Get overall tenant statistics
      const totalTenants = await Tenant.count();
      const activeTenants = await Tenant.count({ where: { status: 'active' } });
      const inactiveTenants = await Tenant.count({ where: { status: 'inactive' } });
      const suspendedTenants = await Tenant.count({ where: { status: 'suspended' } });

      // Get user statistics
      const totalUsers = await User.count();
      const activeUsers = await User.count({ where: { status: 'active' } });
      const adminUsers = await User.count({ where: { role: 'admin' } });

      return res.status(200).json({
        success: true,
        data: {
          tenants: {
            total: totalTenants,
            active: activeTenants,
            inactive: inactiveTenants,
            suspended: suspendedTenants
          },
          users: {
            total: totalUsers,
            active: activeUsers,
            admins: adminUsers
          }
        },
        timestamp: new Date().toISOString()
      });
    } catch (error: any) {
      console.error('Error getting stats:', error);
      return res.status(500).json({
        success: false,
        message: 'Internal server error while fetching statistics.',
        ...(process.env.NODE_ENV === 'development' && { stack: error.stack })
      });
    }
  }

  /**
   * Activate/deactivate tenant
   */
  static async updateTenantStatus(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const { status } = req.body;

      if (!id) {
        return res.status(400).json({
          success: false,
          message: 'Tenant ID is required.'
        });
      }

      if (!status || !['active', 'inactive', 'suspended'].includes(status)) {
        return res.status(400).json({
          success: false,
          message: 'Valid status is required (active, inactive, suspended).'
        });
      }

      const tenant = await Tenant.findByPk(id);
      if (!tenant) {
        return res.status(404).json({
          success: false,
          message: 'Tenant not found.'
        });
      }

      await tenant.update({ status });

      return res.status(200).json({
        success: true,
        message: `Tenant status updated to ${status}.`,
        data: {
          id: tenant.id,
          status: tenant.status
        },
        timestamp: new Date().toISOString()
      });
    } catch (error: any) {
      console.error('Error updating tenant status:', error);
      return res.status(500).json({
        success: false,
        message: 'Internal server error while updating tenant status.',
        ...(process.env.NODE_ENV === 'development' && { stack: error.stack })
      });
    }
  }

  /**
   * Activate/deactivate user
   */
  static async updateUserStatus(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const { status } = req.body;

      if (!id) {
        return res.status(400).json({
          success: false,
          message: 'User ID is required.'
        });
      }

      if (!status || !['active', 'inactive', 'suspended'].includes(status)) {
        return res.status(400).json({
          success: false,
          message: 'Valid status is required (active, inactive, suspended).'
        });
      }

      const user = await User.findByPk(id);
      if (!user) {
        return res.status(404).json({
          success: false,
          message: 'User not found.'
        });
      }

      await user.update({ status });

      return res.status(200).json({
        success: true,
        message: `User status updated to ${status}.`,
        data: {
          id: user.id,
          status: user.status
        },
        timestamp: new Date().toISOString()
      });
    } catch (error: any) {
      console.error('Error updating user status:', error);
      return res.status(500).json({
        success: false,
        message: 'Internal server error while updating user status.',
        ...(process.env.NODE_ENV === 'development' && { stack: error.stack })
      });
    }
  }
}

export default AdminController;