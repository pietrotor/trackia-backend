import { Inject, Injectable } from '@nestjs/common';
import { DatabaseErrorHandler } from '@infrastructure/errors/database-error.handler';
import {
  PROPERTY_REPOSITORY,
  PropertyRepository,
} from '@domain/properties/repositories/property.repository';
import { UpdatePropertyDto } from '../dto/update-property.dto';

@Injectable()
export class UpdatePropertyUseCase {
  constructor(
    @Inject(PROPERTY_REPOSITORY)
    private readonly propertyRepository: PropertyRepository,
  ) {}

  async execute(
    id: string,
    updatePropertyDto: UpdatePropertyDto,
    organizationId: string,
  ) {
    try {
      const property = await this.propertyRepository.findById(
        id,
        organizationId,
      );

      if (!property) {
        DatabaseErrorHandler.handleNotFound('Property', id);
      }

      const company = await this.propertyRepository.update(
        id,
        updatePropertyDto,
        organizationId,
      );

      return company;
    } catch (error) {
      DatabaseErrorHandler.handle(error, 'CreateCompany');
    }
  }
}
