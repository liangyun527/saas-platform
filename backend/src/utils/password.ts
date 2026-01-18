import bcrypt from 'bcryptjs';

class PasswordUtil {
  /**
   * Hash a password
   * @param password - Plain text password to hash
   * @returns Hashed password
   */
  static async hashPassword(password: string): Promise<string> {
    const saltRounds = 12; // Recommended number of salt rounds
    return await bcrypt.hash(password, saltRounds);
  }

  /**
   * Compare a plain text password with a hashed password
   * @param password - Plain text password
   * @param hashedPassword - Previously hashed password
   * @returns True if passwords match, false otherwise
   */
  static async comparePassword(password: string, hashedPassword: string): Promise<boolean> {
    return await bcrypt.compare(password, hashedPassword);
  }

  /**
   * Validate password strength
   * @param password - Password to validate
   * @returns Object containing validation result and error message if any
   */
  static validatePasswordStrength(password: string): { isValid: boolean; errorMessage?: string } {
    // At least 8 characters
    if (password.length < 8) {
      return {
        isValid: false,
        errorMessage: 'Password must be at least 8 characters long'
      };
    }

    // At least one uppercase letter
    if (!/[A-Z]/.test(password)) {
      return {
        isValid: false,
        errorMessage: 'Password must contain at least one uppercase letter'
      };
    }

    // At least one lowercase letter
    if (!/[a-z]/.test(password)) {
      return {
        isValid: false,
        errorMessage: 'Password must contain at least one lowercase letter'
      };
    }

    // At least one number
    if (!/\d/.test(password)) {
      return {
        isValid: false,
        errorMessage: 'Password must contain at least one number'
      };
    }

    // At least one special character
    if (!/[!@#$%^&*(),.?":{}|<>]/.test(password)) {
      return {
        isValid: false,
        errorMessage: 'Password must contain at least one special character'
      };
    }

    return { isValid: true };
  }
}

export default PasswordUtil;