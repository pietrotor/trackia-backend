import { Injectable, Inject } from '@nestjs/common';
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
import { QueryUnitsDto } from '../dto/query-units.dto';

export interface PaginatedUnitsResponse {
  data: UnitResponseDto[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

@Injectable()
export class ListPropertyUnitsUseCase {
  constructor(
    @Inject(UNIT_REPOSITORY)
    private readonly unitRepository: UnitRepository,
    @Inject(UNIT_IMAGE_REPOSITORY)
    private readonly imageRepository: UnitImageRepository,
  ) {}

  async execute(
    propertyId: string,
    organizationId: string,
    query: QueryUnitsDto,
  ): Promise<PaginatedUnitsResponse> {
    const paginatedUnits = await this.unitRepository.findByPropertyId({
      propertyId,
      organizationId,
      page: query.page,
      limit: query.limit,
      search: query.search,
      type: query.type,
      status: query.status,
    });

    // Load images for each unit
    const unitsWithImages = await Promise.all(
      paginatedUnits.data.map(async (unit) => {
        const images = await this.imageRepository.findByUnitId(
          unit.id,
          organizationId,
        );
        return new Unit({ ...unit, images });
      }),
    );

    return {
      data: unitsWithImages.map(UnitResponseDto.fromDomain),
      total: paginatedUnits.total,
      page: paginatedUnits.page,
      limit: paginatedUnits.limit,
      totalPages: paginatedUnits.totalPages,
    };
  }
}
