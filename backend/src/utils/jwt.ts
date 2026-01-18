import jwt from 'jsonwebtoken';
import dotenv from 'dotenv';

dotenv.config();

interface JwtPayload {
  userId: string;
  tenantId: string;
  role: string;
}

class JwtUtil {
  /**
   * Generate JWT token
   * @param payload - Data to include in the token
   * @returns Generated token
   */
  static generateToken(payload: JwtPayload): string {
    const secret = process.env.JWT_SECRET || 'fallback_secret';
    const expiresIn = process.env.JWT_EXPIRES_IN || '24h';
    
    return jwt.sign(payload, secret, { expiresIn });
  }

  /**
   * Verify JWT token
   * @param token - Token to verify
   * @returns Decoded token payload
   */
  static verifyToken(token: string): JwtPayload | null {
    try {
      const secret = process.env.JWT_SECRET || 'fallback_secret';
      return jwt.verify(token, secret) as JwtPayload;
    } catch (error) {
      console.error('Token verification error:', error);
      return null;
    }
  }

  /**
   * Decode JWT token without verification (for getting payload without validation)
   * @param token - Token to decode
   * @returns Decoded token payload
   */
  static decodeToken(token: string): JwtPayload | null {
    try {
      return jwt.decode(token) as JwtPayload;
    } catch (error) {
      console.error('Token decoding error:', error);
      return null;
    }
  }
}

export default JwtUtil;