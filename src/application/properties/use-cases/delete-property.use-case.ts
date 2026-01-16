import { Inject, Injectable } from '@nestjs/common';
import { DatabaseErrorHandler } from '@infrastructure/errors/database-error.handler';
import {
  PROPERTY_REPOSITORY,
  PropertyRepository,
} from '@domain/properties/repositories/property.repository';

@Injectable()
export class DeletePropertyUseCase {
  constructor(
    @Inject(PROPERTY_REPOSITORY)
    private readonly propertyRepository: PropertyRepository,
  ) {}

  async execute(id: string, organizationId: string): Promise<void> {
    try {
      // Check if property exists
      const property = await this.propertyRepository.findById(
        id,
        organizationId,
      );
      if (!property) {
        DatabaseErrorHandler.handleNotFound('Property', id);
      }

      await this.propertyRepository.delete(id, organizationId);
    } catch (error) {
      if (error.status) throw error; // Re-throw HTTP exceptions
      DatabaseErrorHandler.handle(error, 'DeletePropertyUseCase');
    }
  }
}
