import { UnitImage } from '@domain/units/entities/unit-image.entity';
import { UnitImageSchema } from '../schema/unit-image.schema';

export class UnitImageMapper {
  static toDomain(schema: UnitImageSchema): UnitImage {
    return new UnitImage({
      id: schema.id,
      unitId: schema.unitId,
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

  static toPersistence(domain: UnitImage): UnitImageSchema {
    return {
      id: domain.id,
      unitId: domain.unitId,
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
