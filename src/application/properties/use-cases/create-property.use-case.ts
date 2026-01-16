import { Inject, Injectable } from '@nestjs/common';
import { DatabaseErrorHandler } from '@infrastructure/errors/database-error.handler';
import {
  PROPERTY_REPOSITORY,
  PropertyRepository,
} from '@domain/properties/repositories/property.repository';
import { CreatePropertyDto } from '../dto/create-property.dto';

@Injectable()
export class CreatePropertyUseCase {
  constructor(
    @Inject(PROPERTY_REPOSITORY)
    private readonly propertyRepository: PropertyRepository,
  ) {}

  async execute(createPropertyDto: CreatePropertyDto, organizationId: string) {
    try {
      const company = await this.propertyRepository.create({
        ...createPropertyDto,
        organizationId,
        isActive: createPropertyDto.isActive ?? true,
      });

      return company;
    } catch (error) {
      DatabaseErrorHandler.handle(error, 'CreateCompany');
    }
  }
}
