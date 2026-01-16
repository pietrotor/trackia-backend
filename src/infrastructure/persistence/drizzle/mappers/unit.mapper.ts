import {
  Unit,
  UnitType,
  UnitStatus,
} from '@domain/units/entities/unit.entity';
import { UnitSchema } from '../schema/unit.schema';
import { UnitFeatures } from '@domain/units/value-objects/unit-features.vo';

export class UnitMapper {
  static toDomain(raw: UnitSchema): Unit {
    return new Unit({
      id: raw.id,
      organizationId: raw.organizationId,
      propertyId: raw.propertyId,
      name: raw.name,
      description: raw.description,
      floor: raw.floor,
      type: raw.type as UnitType,
      currentStatus: raw.currentStatus as UnitStatus,
      rentPrice: raw.rentPrice,
      rentCurrency: raw.rentCurrency,
      totalArea: raw.totalArea,
      bedrooms: raw.bedrooms ?? null,
      bathrooms: raw.bathrooms ?? null,
      features: raw.features as UnitFeatures,
      isActive: raw.isActive,
      deleted: raw.deleted,
      createdAt: raw.createdAt,
      updatedAt: raw.updatedAt,
    });
  }

  static toPersistence(domain: Unit): UnitSchema {
    // This is often not needed if we insert directly, but good for completeness if used
    // Drizzle inserts usually take a subset of schema (NewUnitSchema)
    throw new Error(
      'Not implemented: direct domain to persistence mapping. Use values() object instead.',
    );
  }
}
