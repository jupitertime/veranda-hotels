'use strict';
const { Model } = require('sequelize');

export default (sequelize, DataTypes) => {
  class Property extends Model {
    static associate(models) {
      // Property → User (owner)
      Property.belongsTo(models.User, {
        foreignKey: 'user_id',
        as: 'owner'
      });

      // Property → Location
      Property.belongsTo(models.Location, {
        foreignKey: 'location_id',
        as: 'location'
      });

      // Property ↔ Amenities (M:N)
      Property.belongsToMany(models.Amenity, {
        through: 'property_amenities',
        foreignKey: 'property_id',
        otherKey: 'amenity_id',
        as: 'amenities'
      });

      // Property → Bookings
      Property.hasMany(models.Booking, {
        foreignKey: 'property_id',
        as: 'bookings'
      });

      // Property → Reviews
      Property.hasMany(models.Review, {
        foreignKey: 'property_id',
        as: 'reviews'
      });

      // Property → Favorites
      Property.hasMany(models.Favorite, {
        foreignKey: 'property_id',
        as: 'favorites'
      });
    }
  }

  Property.init({
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true
    },
    user_id: {
      type: DataTypes.UUID,
      allowNull: false
    },
    location_id: {
      type: DataTypes.UUID,
      allowNull: false
    },
    title: {
      type: DataTypes.STRING(255),
      allowNull: false
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: false
    },
    price_per_night: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false
    },
    bedrooms: {
      type: DataTypes.INTEGER,
      allowNull: false
    },
    bathrooms: {
      type: DataTypes.INTEGER,
      allowNull: false
    },
    max_guest: {
      type: DataTypes.INTEGER,
      allowNull: false
    },
    square_meters: DataTypes.DECIMAL(10, 2),
    photos: {
      type: DataTypes.JSONB,
      defaultValue: []
    },
    main_photo: DataTypes.TEXT,
    address: DataTypes.TEXT,
    latitude: DataTypes.DECIMAL(10, 8),
    longitude: DataTypes.DECIMAL(11, 8),
    // Денормализованные поля
    views_count: {
      type: DataTypes.INTEGER,
      defaultValue: 0
    },
    bookings_count: {
      type: DataTypes.INTEGER,
      defaultValue: 0
    },
    average_rating: {
      type: DataTypes.DECIMAL(3, 2),
      defaultValue: 0
    },
    reviews_count: {
      type: DataTypes.INTEGER,
      defaultValue: 0
    },
    instant_book: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false
    },
    is_approved: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
    }
  }, {
    sequelize,
    modelName: 'Property',
    tableName: 'properties',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at'
  });

  return Property;
};
