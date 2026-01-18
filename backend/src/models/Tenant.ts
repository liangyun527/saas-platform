import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../config/database';

interface TenantAttributes {
  id: string;
  name: string;
  email: string;
  phone?: string;
  subdomain: string;
  status: 'active' | 'inactive' | 'suspended';
  verificationToken?: string;
  verified: boolean;
  createdAt: Date;
  updatedAt: Date;
}

// Interface for creation attributes (id is optional as it's auto-generated)
interface TenantCreationAttributes extends Optional<TenantAttributes, 'id' | 'status' | 'verified' | 'createdAt' | 'updatedAt'> {}

// Actual model class
class Tenant extends Model<TenantAttributes, TenantCreationAttributes> implements TenantAttributes {
  public id!: string;
  public name!: string;
  public email!: string;
  public phone!: string;
  public subdomain!: string;
  public status!: 'active' | 'inactive' | 'suspended';
  public verificationToken!: string;
  public verified!: boolean;
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;

  // Associate the model to the table in the database
  static associate() {
    // Define associations here if needed
  }
}

Tenant.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    name: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    email: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true,
      validate: {
        isEmail: true,
      },
    },
    phone: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    subdomain: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true,
      validate: {
        is: {
          args: /^[a-zA-Z0-9][a-zA-Z0-9-]{1,61}[a-zA-Z0-9]$/,
          msg: 'Subdomain must be alphanumeric and may contain hyphens (but not at the start or end)',
        },
      },
    },
    status: {
      type: DataTypes.ENUM('active', 'inactive', 'suspended'),
      defaultValue: 'inactive',
    },
    verificationToken: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    verified: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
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
    tableName: 'tenants',
    sequelize, // passing the sequelize instance is required
    indexes: [
      {
        unique: true,
        fields: ['subdomain'],
      },
      {
        unique: true,
        fields: ['email'],
      },
    ],
  }
);

export default Tenant;