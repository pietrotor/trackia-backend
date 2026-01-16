import { UnitImage } from '../entities/unit-image.entity';

export const UNIT_IMAGE_REPOSITORY = 'UNIT_IMAGE_REPOSITORY';

export interface UnitImageRepository {
  save(image: UnitImage): Promise<void>;
  findById(id: string, organizationId: string): Promise<UnitImage | null>;
  findByUnitId(unitId: string, organizationId: string): Promise<UnitImage[]>;
  delete(id: string, organizationId: string): Promise<void>;
  countByUnitId(unitId: string, organizationId: string): Promise<number>;
  clearPrimaryFlags(unitId: string, organizationId: string): Promise<void>;
  updateMany(images: UnitImage[]): Promise<void>;
}
