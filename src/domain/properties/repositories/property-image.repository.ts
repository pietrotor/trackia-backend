import { PropertyImage } from '../entities/property-image.entity';

export const PROPERTY_IMAGE_REPOSITORY = 'PROPERTY_IMAGE_REPOSITORY';

export interface PropertyImageRepository {
  save(image: PropertyImage): Promise<void>;
  findById(
    id: string,
    organizationId: string,
  ): Promise<PropertyImage | null>;
  findByPropertyId(
    propertyId: string,
    organizationId: string,
  ): Promise<PropertyImage[]>;
  delete(id: string, organizationId: string): Promise<void>;
  countByPropertyId(
    propertyId: string,
    organizationId: string,
  ): Promise<number>;
  clearPrimaryFlags(
    propertyId: string,
    organizationId: string,
  ): Promise<void>;
  updateMany(images: PropertyImage[]): Promise<void>;
}
