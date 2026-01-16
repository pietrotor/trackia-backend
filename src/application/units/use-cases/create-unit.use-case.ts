import { Injectable, Inject } from '@nestjs/common';
import {
  UnitRepository,
  UNIT_REPOSITORY,
} from '@domain/units/repositories/unit.repository';
import { CreateUnitDto } from '../dto/unit/create-unit.dto';
import { UnitResponseDto } from '../dto/unit/unit.response.dto';
import { Unit, UnitStatus } from '@domain/units/entities/unit.entity';
import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class CreateUnitUseCase {
  constructor(
    @Inject(UNIT_REPOSITORY)
    private readonly unitRepository: UnitRepository,
  ) {}

  async execute(dto: CreateUnitDto): Promise<UnitResponseDto> {
    const unit = new Unit({
      id: uuidv4(),
      organizationId: dto.organizationId,
      propertyId: dto.propertyId,
      name: dto.name,
      description: dto.description,
      floor: dto.floor,
      type: dto.type,
      currentStatus: UnitStatus.AVAILABLE,
      rentPrice: dto.rentPrice,
      rentCurrency: dto.rentCurrency ?? 'USD',
      totalArea: dto.totalArea,
      bedrooms: dto.bedrooms,
      bathrooms: dto.bathrooms,
      features: dto.features ?? {},
      isActive: true,
      deleted: false,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    await this.unitRepository.save(unit);

    return UnitResponseDto.fromDomain(unit);
  }
}
