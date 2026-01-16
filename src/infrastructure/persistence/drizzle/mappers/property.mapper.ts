import { PropertyType } from '@domain/properties/value-objects/type.vo';
import { PropertySchema } from '../schema';
import { Property } from '@domain/properties/entities/property.entity';

export class PropertyMapper {
  static toDomain(schema: PropertySchema): Property {
    return new Property({
      id: schema.id,
      name: schema.name,
      description: schema.description,
      city: schema.city,
      country: schema.country,
      address: schema.address,
      latitude: schema.latitude,
      longitude: schema.longitude,
      organizationId: schema.organizationId,
      isActive: schema.isActive,
      type: schema.type as PropertyType,
      deleted: schema.deleted,
      createdAt: schema.createdAt,
      updatedAt: schema.updatedAt,
    });
  }

  static toPersistence(
    domain: Property,
  ): Omit<PropertySchema, 'createdAt' | 'updatedAt'> {
    return {
      id: domain.id,
      name: domain.name,
      description: domain.description,
      city: domain.city,
      country: domain.country,
      address: domain.address,
      latitude: domain.latitude,
      longitude: domain.longitude,
      organizationId: domain.organizationId,
      isActive: domain.isActive,
      type: domain.type as PropertyType,
      deleted: domain.deleted,
    };
  }
}
