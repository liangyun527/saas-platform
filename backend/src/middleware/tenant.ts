import { Request, Response, NextFunction } from 'express';
import { Tenant } from '../models/Tenant';

/**
 * Middleware to validate and attach tenant information to the request
 * This ensures that each request is properly associated with a valid tenant
 */
export const tenantMiddleware = async (req: Request, res: Response, next: NextFunction) => {
  try {
    // Extract tenant identifier from subdomain or header
    let tenantId: string | undefined;
    
    // Method 1: From X-Tenant-ID header (used by frontend)
    tenantId = req.header('X-Tenant-ID');
    
    // Method 2: From subdomain (if deployed with multi-tenant subdomains)
    if (!tenantId) {
      const host = req.get('Host');
      if (host) {
        const subdomainMatch = host.match(/^([^.]+)\./);
        if (subdomainMatch && subdomainMatch[1]) {
          const subdomain = subdomainMatch[1];
          // Find tenant by subdomain
          const tenant = await Tenant.findOne({ where: { subdomain } });
          if (tenant) {
            tenantId = tenant.id;
          }
        }
      }
    }
    
    // Method 3: From route parameter (fallback)
    if (!tenantId && req.params.tenantId) {
      tenantId = req.params.tenantId;
    }
    
    if (!tenantId) {
      return res.status(400).json({
        success: false,
        message: 'Tenant ID is required'
      });
    }
    
    // Verify tenant exists and is active
    const tenant = await Tenant.findByPk(tenantId);
    if (!tenant) {
      return res.status(404).json({
        success: false,
        message: 'Tenant not found'
      });
    }
    
    if (tenant.status !== 'active') {
      return res.status(403).json({
        success: false,
        message: 'Tenant is not active'
      });
    }
    
    // Attach tenant info to request
    req.tenant = {
      id: tenant.id,
      name: tenant.name,
      subdomain: tenant.subdomain,
      status: tenant.status
    };
    
    next();
  } catch (error) {
    console.error('Tenant middleware error:', error);
    return res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

/**
 * Helper function to add tenant filter to database queries
 * Ensures data isolation between tenants
 */
export const addTenantFilter = (model: any, tenantId: string) => {
  return {
    ...model,
    tenantId // Add tenantId to the model for data isolation
  };
};

// Extend Express Request type to include tenant
declare global {
  namespace Express {
    interface Request {
      tenant?: {
        id: string;
        name: string;
        subdomain: string;
        status: string;
      };
    }
  }
}