import { Inject, Injectable } from '@nestjs/common';
import { DatabaseErrorHandler } from '@infrastructure/errors/database-error.handler';
import {
  PROPERTY_REPOSITORY,
  PropertyRepository,
} from '@domain/properties/repositories/property.repository';
import {
  PROPERTY_IMAGE_REPOSITORY,
  PropertyImageRepository,
} from '@domain/properties/repositories/property-image.repository';
import { Property } from '@domain/properties/entities/property.entity';

@Injectable()
export class GetPropertyUseCase {
  constructor(
    @Inject(PROPERTY_REPOSITORY)
    private readonly propertyRepository: PropertyRepository,
    @Inject(PROPERTY_IMAGE_REPOSITORY)
    private readonly imageRepository: PropertyImageRepository,
  ) {}

  async execute(id: string, organizationId: string): Promise<Property> {
    try {
      const property =
        (await this.propertyRepository.findById(id, organizationId)) ??
        DatabaseErrorHandler.handleNotFound('Property', id);

      // Load images
      const images = await this.imageRepository.findByPropertyId(
        id,
        organizationId,
      );

      return new Property({ ...property, images });
    } catch (error) {
      if (error.status) throw error; // Re-throw HTTP exceptions
      DatabaseErrorHandler.handle(error, 'GetPropertyUseCase');
    }
  }
}
