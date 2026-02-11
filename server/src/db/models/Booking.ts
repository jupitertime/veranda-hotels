'use strict';
const { Model } = require('sequelize');

export default (sequelize, DataTypes) => {
  class Booking extends Model {
    static associate(models) {
      // Booking → Property
      Booking.belongsTo(models.Property, {
        foreignKey: 'property_id',
        as: 'property'
      });

      // Booking → User
      Booking.belongsTo(models.User, {
        foreignKey: 'user_id',
        as: 'user'
      });

      // Booking → Review (1:1)
      Booking.hasOne(models.Review, {
        foreignKey: 'booking_id',
        as: 'review'
      });
    }
  }

  Booking.init({
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true
    },
    property_id: {
      type: DataTypes.UUID,
      allowNull: false
    },
    user_id: {
      type: DataTypes.UUID,
      allowNull: false
    },
    check_in: {
      type: DataTypes.DATEONLY,
      allowNull: false
    },
    check_out: {
      type: DataTypes.DATEONLY,
      allowNull: false
    },
    guests_count: {
      type: DataTypes.INTEGER,
      allowNull: false
    },
    nights_count: {
      type: DataTypes.INTEGER,
      allowNull: false
    },
    base_price_per_night: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false
    },
    total_price: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false
    },
    status: {
      type: DataTypes.STRING(20),
      defaultValue: 'pending',
      validate: {
        isIn: [['pending', 'confirmed', 'cancelled', 'completed']]
      }
    },
    cancellation_reason: DataTypes.TEXT,
    cancelled_by: DataTypes.STRING(20),
    cancelled_at: DataTypes.DATE,
    special_requests: DataTypes.TEXT
  }, {
    sequelize,
    modelName: 'Booking',
    tableName: 'bookings',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at'
  });

  return Booking;
};
