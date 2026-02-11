'use strict';
const { Model } = require('sequelize');

export default (sequelize, DataTypes) => {
  class Amenity extends Model {
    static associate(models) {
      // Amenity ↔ Properties (M:N)
      Amenity.belongsToMany(models.Property, {
        through: 'property_amenities',
        foreignKey: 'amenity_id',
        otherKey: 'property_id',
        as: 'properties'
      });
    }
  }

  Amenity.init({
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true
    },
    title: {
      type: DataTypes.STRING(100),
      allowNull: false
    },
    icon: DataTypes.STRING(50)
  }, {
    sequelize,
    modelName: 'Amenity',
    tableName: 'amenities',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: false
  });

  return Amenity;
};
