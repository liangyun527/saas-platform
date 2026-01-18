import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../config/database';

interface UserAttributes {
  id: string;
  tenantId: string;
  email: string;
  password: string;
  firstName?: string;
  lastName?: string;
  role: 'admin' | 'user';
  status: 'active' | 'inactive' | 'suspended';
  lastLoginAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

// Interface for creation attributes (some fields are optional during creation)
interface UserCreationAttributes extends Optional<UserAttributes, 'id' | 'role' | 'status' | 'lastLoginAt' | 'createdAt' | 'updatedAt'> {}

class User extends Model<UserAttributes, UserCreationAttributes> implements UserAttributes {
  public id!: string;
  public tenantId!: string;
  public email!: string;
  public password!: string;
  public firstName!: string;
  public lastName!: string;
  public role!: 'admin' | 'user';
  public status!: 'active' | 'inactive' | 'suspended';
  public lastLoginAt!: Date;
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;

  // Helper method to check password
  public validatePassword(password: string): boolean {
    // This would use bcrypt in a real implementation
    return this.password === password; // Placeholder - use bcrypt in production
  }

  // Associate the model to the table in the database
  static associate() {
    // Define associations here if needed
    // Example: User.belongsTo(Tenant, { foreignKey: 'tenantId' });
  }
}

User.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    tenantId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: 'tenants',
        key: 'id',
      },
      onDelete: 'CASCADE',
      onUpdate: 'CASCADE',
    },
    email: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true,
      validate: {
        isEmail: true,
      },
    },
    password: {
      type: DataTypes.STRING,
      allowNull: false,
      validate: {
        len: [8, 128], // Password must be at least 8 characters
      },
    },
    firstName: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    lastName: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    role: {
      type: DataTypes.ENUM('admin', 'user'),
      defaultValue: 'user',
    },
    status: {
      type: DataTypes.ENUM('active', 'inactive', 'suspended'),
      defaultValue: 'active',
    },
    lastLoginAt: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    createdAt: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW,
    },
    updatedAt: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW,
    },
  },
  {
    tableName: 'users',
    sequelize, // passing the sequelize instance is required
    indexes: [
      {
        unique: true,
        fields: ['email'],
      },
      {
        unique: false, // Not unique, multiple users per tenant
        fields: ['tenantId'],
      },
    ],
    hooks: {
      beforeCreate: (user) => {
        // Ensure tenantId is always set for data isolation
        if (!user.tenantId) {
          throw new Error('Tenant ID is required for user creation');
        }
      },
      beforeUpdate: (user) => {
        // Ensure tenantId cannot be changed after creation
        if (user.changed('tenantId')) {
          throw new Error('Tenant ID cannot be changed after user creation');
        }
      }
    }
  }
);

export default User;