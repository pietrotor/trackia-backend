import { Inject, Injectable } from '@nestjs/common';
import { DatabaseErrorHandler } from '@infrastructure/errors/database-error.handler';
import {
  PROPERTY_REPOSITORY,
  PropertyRepository,
  PaginatedProperties,
} from '@domain/properties/repositories/property.repository';
import {
  PROPERTY_IMAGE_REPOSITORY,
  PropertyImageRepository,
} from '@domain/properties/repositories/property-image.repository';
import { Property } from '@domain/properties/entities/property.entity';
import { QueryPropertiesDto } from '../dto/query-properties.dto';

@Injectable()
export class GetPropertiesUseCase {
  constructor(
    @Inject(PROPERTY_REPOSITORY)
    private readonly propertyRepository: PropertyRepository,
    @Inject(PROPERTY_IMAGE_REPOSITORY)
    private readonly imageRepository: PropertyImageRepository,
  ) {}

  async execute(
    organizationId: string,
    query: QueryPropertiesDto,
  ): Promise<PaginatedProperties> {
    try {
      const result = await this.propertyRepository.findAll({
        organizationId,
        page: query.page,
        limit: query.limit,
        search: query.search,
        type: query.type,
      });

      // Load images for each property
      const propertiesWithImages = await Promise.all(
        result.data.map(async (property) => {
          const images = await this.imageRepository.findByPropertyId(
            property.id,
            organizationId,
          );
          return new Property({ ...property, images });
        }),
      );

      return {
        ...result,
        data: propertiesWithImages,
      };
    } catch (error) {
      DatabaseErrorHandler.handle(error, 'GetPropertiesUseCase');
    }
  }
}
