import { Injectable, Inject, NotFoundException } from '@nestjs/common';
import {
  UnitRepository,
  UNIT_REPOSITORY,
} from '@domain/units/repositories/unit.repository';
import {
  UnitImageRepository,
  UNIT_IMAGE_REPOSITORY,
} from '@domain/units/repositories/unit-image.repository';
import { Unit } from '@domain/units/entities/unit.entity';
import { UnitResponseDto } from '../dto/unit/unit.response.dto';

@Injectable()
export class GetUnitByIdUseCase {
  constructor(
    @Inject(UNIT_REPOSITORY)
    private readonly unitRepository: UnitRepository,
    @Inject(UNIT_IMAGE_REPOSITORY)
    private readonly imageRepository: UnitImageRepository,
  ) {}

  async execute(id: string, organizationId: string): Promise<UnitResponseDto> {
    const unit = await this.unitRepository.findById(id, organizationId);

    if (!unit) {
      throw new NotFoundException(`Unit with ID ${id} not found`);
    }

    // Load images
    const images = await this.imageRepository.findByUnitId(id, organizationId);

    const unitWithImages = new Unit({ ...unit, images });

    return UnitResponseDto.fromDomain(unitWithImages);
  }
}
