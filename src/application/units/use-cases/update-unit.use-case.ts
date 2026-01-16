import { Injectable, Inject, NotFoundException } from '@nestjs/common';
import {
  UnitRepository,
  UNIT_REPOSITORY,
} from '@domain/units/repositories/unit.repository';
import { UpdateUnitDto } from '../dto/unit/update-unit.dto';
import { UnitResponseDto } from '../dto/unit/unit.response.dto';

@Injectable()
export class UpdateUnitUseCase {
  constructor(
    @Inject(UNIT_REPOSITORY)
    private readonly unitRepository: UnitRepository,
  ) {}

  async execute(
    id: string,
    dto: UpdateUnitDto,
    organizationId: string,
  ): Promise<UnitResponseDto> {
    const unit = await this.unitRepository.findById(id, organizationId);

    if (!unit) {
      throw new NotFoundException(`Unit with ID ${id} not found`);
    }

    const updatedUnit = unit.update({
      name: dto.name,
      description: dto.description,
      floor: dto.floor,
      type: dto.type,
      // Status update logic is usually separate (changeStatus), but can be here for CRUD
      currentStatus: dto.currentStatus,
      rentPrice: dto.rentPrice,
      rentCurrency: dto.rentCurrency,
      totalArea: dto.totalArea,
      bedrooms: dto.bedrooms,
      bathrooms: dto.bathrooms,
      features: dto.features,
    });

    await this.unitRepository.save(updatedUnit);

    return UnitResponseDto.fromDomain(updatedUnit);
  }
}
