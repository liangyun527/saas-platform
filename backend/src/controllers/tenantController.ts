import { Request, Response } from 'express';
import TenantService from '../services/tenantService';
import { Tenant } from '../models/Tenant';

// Request body interface for tenant registration
interface TenantRegistrationBody {
  name: string;
  email: string;
  phone?: string;
  password: string;
  subdomain: string;
}

/**
 * Controller for tenant-related operations
 */
class TenantController {
  /**
   * Register a new tenant
   */
  static async register(req: Request, res: Response) {
    try {
      const { name, email, phone, password, subdomain } = req.body as TenantRegistrationBody;

      // Validation
      if (!name || !email || !password || !subdomain) {
        return res.status(400).json({
          success: false,
          message: 'Missing required fields: name, email, password, and subdomain are required.'
        });
      }

      // Call service to create tenant
      const result = await TenantService.createTenant({
        name,
        email,
        phone,
        password,
        subdomain
      });

      // Return appropriate response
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
      console.error('Error registering tenant:', error);
      return res.status(500).json({
        success: false,
        message: 'Internal server error during tenant registration.',
        ...(process.env.NODE_ENV === 'development' && { stack: error.stack })
      });
    }
  }

  /**
   * Verify tenant email
   */
  static async verifyEmail(req: Request, res: Response) {
    try {
      const { token } = req.body;

      if (!token) {
        return res.status(400).json({
          success: false,
          message: 'Verification token is required.'
        });
      }

      const result = await TenantService.verifyTenantEmail(token);

      return res.status(result.success ? 200 : 400).json({
        success: result.success,
        message: result.message,
        timestamp: new Date().toISOString()
      });
    } catch (error: any) {
      console.error('Error verifying tenant email:', error);
      return res.status(500).json({
        success: false,
        message: 'Internal server error during email verification.',
        ...(process.env.NODE_ENV === 'development' && { stack: error.stack })
      });
    }
  }

  /**
   * Get tenant information
   */
  static async getTenant(req: Request, res: Response) {
    try {
      const tenantId = req.params.id || (req.user ? req.user.tenantId : null);

      if (!tenantId) {
        return res.status(400).json({
          success: false,
          message: 'Tenant ID is required.'
        });
      }

      const result = await TenantService.getTenantById(tenantId);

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
      console.error('Error getting tenant:', error);
      return res.status(500).json({
        success: false,
        message: 'Internal server error while fetching tenant.',
        ...(process.env.NODE_ENV === 'development' && { stack: error.stack })
      });
    }
  }

  /**
   * Update tenant information
   */
  static async updateTenant(req: Request, res: Response) {
    try {
      const tenantId = req.params.id || (req.user ? req.user.tenantId : null);
      const { name, email, phone } = req.body;

      if (!tenantId) {
        return res.status(400).json({
          success: false,
          message: 'Tenant ID is required.'
        });
      }

      // Only allow certain fields to be updated
      const updateData: Partial<Tenant> = {};
      if (name) updateData.name = name;
      if (email) updateData.email = email;
      if (phone) updateData.phone = phone;

      const result = await TenantService.updateTenant(tenantId, updateData);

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
      console.error('Error updating tenant:', error);
      return res.status(500).json({
        success: false,
        message: 'Internal server error while updating tenant.',
        ...(process.env.NODE_ENV === 'development' && { stack: error.stack })
      });
    }
  }

  /**
   * Get all tenants (for admin use)
   */
  static async getAllTenants(req: Request, res: Response) {
    try {
      // This would typically require admin privileges
      if (!req.user || req.user.role !== 'admin') {
        return res.status(403).json({
          success: false,
          message: 'Access denied. Admin role required.'
        });
      }

      // Pagination parameters
      const page = parseInt(req.query.page as string) || 1;
      const size = parseInt(req.query.size as string) || 10;
      const offset = (page - 1) * size;

      // Get tenants with pagination
      const { count, rows } = await Tenant.findAndCountAll({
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
   * Deactivate tenant
   */
  static async deactivateTenant(req: Request, res: Response) {
    try {
      const { id } = req.params;

      if (!id) {
        return res.status(400).json({
          success: false,
          message: 'Tenant ID is required.'
        });
      }

      // Only allow admin to deactivate tenants
      if (!req.user || req.user.role !== 'admin') {
        return res.status(403).json({
          success: false,
          message: 'Access denied. Admin role required.'
        });
      }

      const result = await TenantService.deactivateTenant(id);

      return res.status(result.success ? 200 : 400).json({
        success: result.success,
        message: result.message,
        timestamp: new Date().toISOString()
      });
    } catch (error: any) {
      console.error('Error deactivating tenant:', error);
      return res.status(500).json({
        success: false,
        message: 'Internal server error while deactivating tenant.',
        ...(process.env.NODE_ENV === 'development' && { stack: error.stack })
      });
    }
  }
}

export default TenantController;