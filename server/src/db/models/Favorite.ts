'use strict';
const { Model } = require('sequelize');

export default (sequelize, DataTypes) => {
  class Favorite extends Model {
    static associate(models) {
      // Favorite → User
      Favorite.belongsTo(models.User, {
        foreignKey: 'user_id',
        as: 'user'
      });

      // Favorite → Property
      Favorite.belongsTo(models.Property, {
        foreignKey: 'property_id',
        as: 'property'
      });
    }
  }

  Favorite.init({
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true
    },
    user_id: {
      type: DataTypes.UUID,
      allowNull: false
    },
    property_id: {
      type: DataTypes.UUID,
      allowNull: false
    }
  }, {
    sequelize,
    modelName: 'Favorite',
    tableName: 'favorites',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: false
  });

  return Favorite;
};
