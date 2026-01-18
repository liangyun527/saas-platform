import { v4 as uuidv4 } from 'uuid';
import { Tenant } from '../models/Tenant';
import { User } from '../models/User';
import PasswordUtil from '../utils/password';
import JwtUtil from '../utils/jwt';

interface CreateTenantRequest {
  name: string;
  email: string;
  phone?: string;
  password: string;
  subdomain: string;
}

interface CreateTenantResponse {
  success: boolean;
  message: string;
  data?: {
    tenantId: string;
    userId: string;
    verificationToken?: string;
  };
}

class TenantService {
  /**
   * Create a new tenant with an initial admin user
   */
  static async createTenant(request: CreateTenantRequest): Promise<CreateTenantResponse> {
    try {
      // Check if tenant with subdomain already exists
      const existingTenant = await Tenant.findOne({
        where: { subdomain: request.subdomain }
      });

      if (existingTenant) {
        return {
          success: false,
          message: 'Subdomain already exists. Please choose another one.'
        };
      }

      // Check if email is already used
      const existingEmail = await Tenant.findOne({
        where: { email: request.email }
      });

      if (existingEmail) {
        return {
          success: false,
          message: 'Email is already registered.'
        };
      }

      // Validate password strength
      const passwordValidation = PasswordUtil.validatePasswordStrength(request.password);
      if (!passwordValidation.isValid) {
        return {
          success: false,
          message: passwordValidation.errorMessage
        };
      }

      // Hash the password
      const hashedPassword = await PasswordUtil.hashPassword(request.password);

      // Generate verification token
      const verificationToken = uuidv4();

      // Create the tenant
      const tenant = await Tenant.create({
        name: request.name,
        email: request.email,
        phone: request.phone,
        subdomain: request.subdomain,
        verificationToken,
        status: 'inactive' // Tenant is inactive until email verification
      });

      // Create the initial admin user for this tenant
      const user = await User.create({
        tenantId: tenant.id,
        email: request.email,
        password: hashedPassword,
        firstName: 'Admin',
        lastName: 'User',
        role: 'admin',
        status: 'active'
      });

      return {
        success: true,
        message: 'Tenant created successfully. Please verify your email.',
        data: {
          tenantId: tenant.id,
          userId: user.id,
          verificationToken
        }
      };
    } catch (error: any) {
      console.error('Error creating tenant:', error);
      return {
        success: false,
        message: error.message || 'An error occurred while creating the tenant.'
      };
    }
  }

  /**
   * Verify tenant email using token
   */
  static async verifyTenantEmail(token: string): Promise<{ success: boolean; message: string }> {
    try {
      // Find tenant by verification token
      const tenant = await Tenant.findOne({
        where: { verificationToken: token }
      });

      if (!tenant) {
        return {
          success: false,
          message: 'Invalid verification token.'
        };
      }

      // Update tenant status and clear verification token
      await tenant.update({
        status: 'active',
        verified: true,
        verificationToken: null
      });

      return {
        success: true,
        message: 'Email verified successfully. Your account is now active.'
      };
    } catch (error: any) {
      console.error('Error verifying tenant:', error);
      return {
        success: false,
        message: error.message || 'An error occurred during email verification.'
      };
    }
  }

  /**
   * Get tenant by ID
   */
  static async getTenantById(id: string) {
    try {
      const tenant = await Tenant.findByPk(id, {
        attributes: ['id', 'name', 'email', 'phone', 'subdomain', 'status', 'verified', 'createdAt']
      });

      if (!tenant) {
        return {
          success: false,
          message: 'Tenant not found.'
        };
      }

      return {
        success: true,
        data: tenant
      };
    } catch (error: any) {
      console.error('Error fetching tenant:', error);
      return {
        success: false,
        message: error.message || 'An error occurred while fetching tenant.'
      };
    }
  }

  /**
   * Update tenant information
   */
  static async updateTenant(id: string, updateData: Partial<Tenant>) {
    try {
      const tenant = await Tenant.findByPk(id);

      if (!tenant) {
        return {
          success: false,
          message: 'Tenant not found.'
        };
      }

      // Update allowed fields
      const allowedUpdates = ['name', 'email', 'phone'];
      const filteredUpdateData: Partial<Tenant> = {};

      allowedUpdates.forEach(field => {
        if (updateData[field as keyof Tenant] !== undefined) {
          filteredUpdateData[field as keyof Tenant] = updateData[field as keyof Tenant];
        }
      });

      await tenant.update(filteredUpdateData);

      return {
        success: true,
        message: 'Tenant updated successfully.',
        data: {
          id: tenant.id,
          name: tenant.name,
          email: tenant.email,
          phone: tenant.phone,
          subdomain: tenant.subdomain
        }
      };
    } catch (error: any) {
      console.error('Error updating tenant:', error);
      return {
        success: false,
        message: error.message || 'An error occurred while updating tenant.'
      };
    }
  }

  /**
   * Deactivate tenant (soft delete)
   */
  static async deactivateTenant(id: string) {
    try {
      const tenant = await Tenant.findByPk(id);

      if (!tenant) {
        return {
          success: false,
          message: 'Tenant not found.'
        };
      }

      await tenant.update({ status: 'suspended' });

      return {
        success: true,
        message: 'Tenant deactivated successfully.'
      };
    } catch (error: any) {
      console.error('Error deactivating tenant:', error);
      return {
        success: false,
        message: error.message || 'An error occurred while deactivating tenant.'
      };
    }
  }
}

export default TenantService;