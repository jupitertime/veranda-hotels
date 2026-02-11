'use strict';
const { Model } = require('sequelize');

export default (sequelize, DataTypes) => {
  class Review extends Model {
    static associate(models) {
      // Review → Property
      Review.belongsTo(models.Property, {
        foreignKey: 'property_id',
        as: 'property'
      });

      // Review → User
      Review.belongsTo(models.User, {
        foreignKey: 'user_id',
        as: 'user'
      });

      // Review → Booking (опционально)
      Review.belongsTo(models.Booking, {
        foreignKey: 'booking_id',
        as: 'booking'
      });
    }
  }

  Review.init({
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
    booking_id: {
      type: DataTypes.UUID
    },
    rating: {
      type: DataTypes.SMALLINT,
      allowNull: false,
      validate: { min: 1, max: 5 }
    },
    comment: {
      type: DataTypes.TEXT,
      allowNull: false,
      validate: {
        len: [50, 1000]
      }
    },
    sentiment: {
      type: DataTypes.STRING(20),
      validate: {
        isIn: [['positive', 'neutral', 'negative', null]]
      }
    },
    confidence_score: DataTypes.DECIMAL(3, 2),
    analyzed_at: DataTypes.DATE,
    owner_response: {
      type: DataTypes.TEXT,
      validate: {
        len: [0, 500]
      }
    },
    owner_response_at: DataTypes.DATE,
    deleted_at: DataTypes.DATE
  }, {
    sequelize,
    modelName: 'Review',
    tableName: 'reviews',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at',
    paranoid: true,
    deletedAt: 'deleted_at'
  });

  return Review;
};
