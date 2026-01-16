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
import { ChangeUnitStatusDto } from '../dto/change-unit-status.dto';
import { UnitResponseDto } from '../dto/unit/unit.response.dto';

@Injectable()
export class ChangeUnitStatusUseCase {
  constructor(
    @Inject(UNIT_REPOSITORY)
    private readonly unitRepository: UnitRepository,
    @Inject(UNIT_STATUS_HISTORY_REPOSITORY)
    private readonly statusHistoryRepository: UnitStatusHistoryRepository,
  ) {}

  async execute(
    unitId: string,
    organizationId: string,
    userId: string,
    dto: ChangeUnitStatusDto,
  ): Promise<UnitResponseDto> {
    // Find the unit
    const unit = await this.unitRepository.findById(unitId, organizationId);

    if (!unit) {
      throw new NotFoundException(`Unit with ID ${unitId} not found`);
    }

    // Store previous status
    const previousStatus = unit.currentStatus;

    // Change status
    const updatedUnit = unit.changeStatus(dto.status);

    // Save updated unit
    await this.unitRepository.save(updatedUnit);

    // Create status history entry
    const historyEntry = new UnitStatusHistory({
      id: crypto.randomUUID(),
      unitId: unit.id,
      status: dto.status,
      previousStatus,
      changedBy: userId,
      changedAt: new Date(),
      notes: dto.notes || null,
    });

    await this.statusHistoryRepository.save(historyEntry);

    return UnitResponseDto.fromDomain(updatedUnit);
  }
}
