'use strict';
const { Model } = require('sequelize');

export default (sequelize, DataTypes) => {
  class Location extends Model {
    static associate(models) {
      // Location → Properties
      Location.hasMany(models.Property, {
        foreignKey: 'location_id',
        as: 'properties'
      });
    }
  }

  Location.init({
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true
    },
    country: {
      type: DataTypes.STRING(100),
      allowNull: false
    },
    city: {
      type: DataTypes.STRING(100),
      allowNull: false
    },
    address: DataTypes.TEXT,
    latitude: DataTypes.DECIMAL(10, 8),
    longitude: DataTypes.DECIMAL(11, 8)
  }, {
    sequelize,
    modelName: 'Location',
    tableName: 'locations',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at'
  });

  return Location;
};
