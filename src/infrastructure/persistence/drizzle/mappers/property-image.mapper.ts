import { PropertyImage } from '@domain/properties/entities/property-image.entity';
import { PropertyImageSchema } from '../schema/property-image.schema';

export class PropertyImageMapper {
  static toDomain(schema: PropertyImageSchema): PropertyImage {
    return new PropertyImage({
      id: schema.id,
      propertyId: schema.propertyId,
      organizationId: schema.organizationId,
      url: schema.url,
      key: schema.key,
      filename: schema.filename,
      mimeType: schema.mimeType || '',
      sizeBytes: schema.sizeBytes || 0,
      width: schema.width,
      height: schema.height,
      displayOrder: schema.displayOrder,
      isPrimary: schema.isPrimary,
      uploadedBy: schema.uploadedBy,
      createdAt: schema.createdAt,
      updatedAt: schema.updatedAt,
    });
  }

  static toPersistence(domain: PropertyImage): PropertyImageSchema {
    return {
      id: domain.id,
      propertyId: domain.propertyId,
      organizationId: domain.organizationId,
      url: domain.url,
      key: domain.key,
      filename: domain.filename,
      mimeType: domain.mimeType,
      sizeBytes: domain.sizeBytes,
      width: domain.width,
      height: domain.height,
      displayOrder: domain.displayOrder,
      isPrimary: domain.isPrimary,
      uploadedBy: domain.uploadedBy,
      createdAt: domain.createdAt,
      updatedAt: domain.updatedAt,
    };
  }
}
