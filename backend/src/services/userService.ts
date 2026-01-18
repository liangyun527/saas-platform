import { User } from '../models/User';
import PasswordUtil from '../utils/password';
import JwtUtil from '../utils/jwt';

interface LoginRequest {
  email: string;
  password: string;
}

interface LoginResponse {
  success: boolean;
  message: string;
  data?: {
    token: string;
    user: {
      id: string;
      email: string;
      firstName?: string;
      lastName?: string;
      role: string;
      tenantId: string;
    };
  };
}

interface UpdateUserRequest {
  firstName?: string;
  lastName?: string;
  phone?: string;
}

class UserService {
  /**
   * Authenticate user credentials and return JWT token
   */
  static async login(request: LoginRequest): Promise<LoginResponse> {
    try {
      // Find user by email
      const user = await User.findOne({
        where: { email: request.email },
        attributes: ['id', 'email', 'password', 'firstName', 'lastName', 'role', 'status', 'tenantId']
      });

      if (!user) {
        return {
          success: false,
          message: 'Invalid email or password.'
        };
      }

      // Check if user is active
      if (user.status !== 'active') {
        return {
          success: false,
          message: 'Account is deactivated. Please contact support.'
        };
      }

      // Compare passwords
      const isValidPassword = await PasswordUtil.comparePassword(
        request.password,
        user.password
      );

      if (!isValidPassword) {
        return {
          success: false,
          message: 'Invalid email or password.'
        };
      }

      // Update last login timestamp
      await user.update({ lastLoginAt: new Date() });

      // Generate JWT token
      const token = JwtUtil.generateToken({
        userId: user.id,
        tenantId: user.tenantId,
        role: user.role
      });

      // Return success response with token and user info
      return {
        success: true,
        message: 'Login successful.',
        data: {
          token,
          user: {
            id: user.id,
            email: user.email,
            firstName: user.firstName,
            lastName: user.lastName,
            role: user.role,
            tenantId: user.tenantId
          }
        }
      };
    } catch (error: any) {
      console.error('Error during login:', error);
      return {
        success: false,
        message: error.message || 'An error occurred during login.'
      };
    }
  }

  /**
   * Update user profile information
   */
  static async updateUser(userId: string, updateData: UpdateUserRequest) {
    try {
      const user = await User.findByPk(userId, {
        attributes: ['id', 'email', 'firstName', 'lastName', 'role', 'status', 'tenantId']
      });

      if (!user) {
        return {
          success: false,
          message: 'User not found.'
        };
      }

      if (user.status !== 'active') {
        return {
          success: false,
          message: 'Cannot update deactivated account.'
        };
      }

      // Update allowed fields
      const allowedUpdates = ['firstName', 'lastName', 'phone'];
      const filteredUpdateData: Partial<User> = {};

      allowedUpdates.forEach(field => {
        if (updateData[field as keyof UpdateUserRequest] !== undefined) {
          filteredUpdateData[field as keyof User] = updateData[field as keyof UpdateUserRequest];
        }
      });

      await user.update(filteredUpdateData);

      return {
        success: true,
        message: 'User profile updated successfully.',
        data: {
          id: user.id,
          email: user.email,
          firstName: user.firstName,
          lastName: user.lastName,
          role: user.role,
          tenantId: user.tenantId
        }
      };
    } catch (error: any) {
      console.error('Error updating user:', error);
      return {
        success: false,
        message: error.message || 'An error occurred while updating user.'
      };
    }
  }

  /**
   * Change user password
   */
  static async changePassword(userId: string, currentPassword: string, newPassword: string) {
    try {
      const user = await User.findByPk(userId, {
        attributes: ['id', 'email', 'password', 'firstName', 'lastName', 'role', 'status', 'tenantId']
      });

      if (!user) {
        return {
          success: false,
          message: 'User not found.'
        };
      }

      if (user.status !== 'active') {
        return {
          success: false,
          message: 'Account is deactivated.'
        };
      }

      // Verify current password
      const isValidPassword = await PasswordUtil.comparePassword(
        currentPassword,
        user.password
      );

      if (!isValidPassword) {
        return {
          success: false,
          message: 'Current password is incorrect.'
        };
      }

      // Validate new password strength
      const passwordValidation = PasswordUtil.validatePasswordStrength(newPassword);
      if (!passwordValidation.isValid) {
        return {
          success: false,
          message: passwordValidation.errorMessage || 'New password does not meet security requirements.'
        };
      }

      // Hash and update new password
      const hashedNewPassword = await PasswordUtil.hashPassword(newPassword);
      await user.update({ password: hashedNewPassword });

      return {
        success: true,
        message: 'Password changed successfully.'
      };
    } catch (error: any) {
      console.error('Error changing password:', error);
      return {
        success: false,
        message: error.message || 'An error occurred while changing password.'
      };
    }
  }

  /**
   * Get user by ID
   */
  static async getUserById(userId: string) {
    try {
      const user = await User.findByPk(userId, {
        attributes: ['id', 'email', 'firstName', 'lastName', 'role', 'status', 'tenantId', 'createdAt']
      });

      if (!user) {
        return {
          success: false,
          message: 'User not found.'
        };
      }

      return {
        success: true,
        data: {
          id: user.id,
          email: user.email,
          firstName: user.firstName,
          lastName: user.lastName,
          role: user.role,
          status: user.status,
          tenantId: user.tenantId,
          createdAt: user.createdAt
        }
      };
    } catch (error: any) {
      console.error('Error fetching user:', error);
      return {
        success: false,
        message: error.message || 'An error occurred while fetching user.'
      };
    }
  }

  /**
   * Get all users for a tenant
   */
  static async getUsersByTenant(tenantId: string, page: number = 1, size: number = 10) {
    try {
      const offset = (page - 1) * size;

      const { count, rows } = await User.findAndCountAll({
        where: { tenantId },
        attributes: ['id', 'email', 'firstName', 'lastName', 'role', 'status', 'lastLoginAt', 'createdAt'],
        limit: size,
        offset: offset,
        order: [['createdAt', 'DESC']]
      });

      return {
        success: true,
        data: {
          users: rows,
          pagination: {
            page,
            size,
            total: count,
            pages: Math.ceil(count / size)
          }
        }
      };
    } catch (error: any) {
      console.error('Error fetching users by tenant:', error);
      return {
        success: false,
        message: error.message || 'An error occurred while fetching users.'
      };
    }
  }

  /**
   * Create a new user (for admin use)
   */
  static async createUser(userData: {
    tenantId: string;
    email: string;
    password: string;
    firstName?: string;
    lastName?: string;
    role?: 'admin' | 'user';
  }) {
    try {
      // Check if user with email already exists in the tenant
      const existingUser = await User.findOne({
        where: { email: userData.email, tenantId: userData.tenantId }
      });

      if (existingUser) {
        return {
          success: false,
          message: 'User with this email already exists in the tenant.'
        };
      }

      // Validate password strength
      const passwordValidation = PasswordUtil.validatePasswordStrength(userData.password);
      if (!passwordValidation.isValid) {
        return {
          success: false,
          message: passwordValidation.errorMessage
        };
      }

      // Hash the password
      const hashedPassword = await PasswordUtil.hashPassword(userData.password);

      // Create the user
      const user = await User.create({
        tenantId: userData.tenantId,
        email: userData.email,
        password: hashedPassword,
        firstName: userData.firstName,
        lastName: userData.lastName,
        role: userData.role || 'user'
      });

      return {
        success: true,
        message: 'User created successfully.',
        data: {
          id: user.id,
          email: user.email,
          firstName: user.firstName,
          lastName: user.lastName,
          role: user.role,
          status: user.status,
          tenantId: user.tenantId,
          createdAt: user.createdAt
        }
      };
    } catch (error: any) {
      console.error('Error creating user:', error);
      return {
        success: false,
        message: error.message || 'An error occurred while creating user.'
      };
    }
  }

  /**
   * Update user status (for admin use)
   */
  static async updateUserStatus(userId: string, status: 'active' | 'inactive' | 'suspended') {
    try {
      const user = await User.findByPk(userId);

      if (!user) {
        return {
          success: false,
          message: 'User not found.'
        };
      }

      await user.update({ status });

      return {
        success: true,
        message: `User status updated to ${status}.`,
        data: {
          id: user.id,
          status: user.status
        }
      };
    } catch (error: any) {
      console.error('Error updating user status:', error);
      return {
        success: false,
        message: error.message || 'An error occurred while updating user status.'
      };
    }
  }

  /**
   * Delete user (soft delete by setting status to suspended)
   */
  static async deleteUser(userId: string) {
    try {
      const user = await User.findByPk(userId);

      if (!user) {
        return {
          success: false,
          message: 'User not found.'
        };
      }

      // Instead of deleting, set status to suspended
      await user.update({ status: 'suspended' });

      return {
        success: true,
        message: 'User account deactivated successfully.'
      };
    } catch (error: any) {
      console.error('Error deleting user:', error);
      return {
        success: false,
        message: error.message || 'An error occurred while deactivating user.'
      };
    }
  }
}

export default UserService;