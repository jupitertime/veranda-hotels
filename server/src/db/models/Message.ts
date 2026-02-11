import { DataTypes, Model, Sequelize } from 'sequelize';
import type { DbModels } from '../../types';

export interface MessageAttributes {
  id: string;
  sender_id: string;
  receiver_id: string;
  property_id: string | null;
  message: string;
  read_at: Date | null;
  created_at?: Date;
  updated_at?: Date;
}

export interface MessageCreationAttributes
  extends Partial<Pick<MessageAttributes, 'id' | 'property_id' | 'read_at'>> {}

export default (sequelize: Sequelize) => {
  class Message
    extends Model<MessageAttributes, MessageCreationAttributes>
    implements MessageAttributes
  {
    declare id: string;
    declare sender_id: string;
    declare receiver_id: string;
    declare property_id: string | null;
    declare message: string;
    declare read_at: Date | null;
    declare readonly created_at: Date;
    declare readonly updated_at: Date;

    static associate(models: DbModels): void {
      // @ts-ignore
      Message.belongsTo(models.User, { foreignKey: 'sender_id', as: 'sender' });
      // @ts-ignore
      Message.belongsTo(models.User, { foreignKey: 'receiver_id', as: 'receiver' });
      // @ts-ignore
      Message.belongsTo(models.Property, { foreignKey: 'property_id', as: 'property' });
    }
  }

  Message.init(
    {
      id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
      sender_id: { type: DataTypes.UUID, allowNull: false },
      receiver_id: { type: DataTypes.UUID, allowNull: false },
      property_id: { type: DataTypes.UUID, allowNull: true },
      message: { type: DataTypes.TEXT, allowNull: false },
      read_at: { type: DataTypes.DATE, allowNull: true },
      created_at: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
      updated_at: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
    },
    {
      sequelize,
      modelName: 'Message',
      tableName: 'messages',
      timestamps: true,
      createdAt: 'created_at',
      updatedAt: 'updated_at',
    }
  );

  return Message;
};


