import { Injectable, Inject, NotFoundException } from '@nestjs/common';
import {
  UnitRepository,
  UNIT_REPOSITORY,
} from '@domain/units/repositories/unit.repository';
import {
  UnitStatusHistoryRepository,
  UNIT_STATUS_HISTORY_REPOSITORY,
} from '@domain/units/repositories/unit-status-history.repository';
import { UnitStatusHistory } from '@domain/units/entities/unit-status-history.entity';

@Injectable()
export class GetUnitStatusHistoryUseCase {
  constructor(
    @Inject(UNIT_REPOSITORY)
    private readonly unitRepository: UnitRepository,
    @Inject(UNIT_STATUS_HISTORY_REPOSITORY)
    private readonly statusHistoryRepository: UnitStatusHistoryRepository,
  ) {}

  async execute(
    unitId: string,
    organizationId: string,
  ): Promise<UnitStatusHistory[]> {
    // Verify unit exists and belongs to organization
    const unit = await this.unitRepository.findById(unitId, organizationId);

    if (!unit) {
      throw new NotFoundException(`Unit with ID ${unitId} not found`);
    }

    return this.statusHistoryRepository.findByUnitId(unitId);
  }
}
