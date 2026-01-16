import { Injectable, Inject, NotFoundException } from '@nestjs/common';
import {
  UnitRepository,
  UNIT_REPOSITORY,
} from '@domain/units/repositories/unit.repository';

@Injectable()
export class DeleteUnitUseCase {
  constructor(
    @Inject(UNIT_REPOSITORY)
    private readonly unitRepository: UnitRepository,
  ) {}

  async execute(id: string, organizationId: string): Promise<void> {
    const unit = await this.unitRepository.findById(id, organizationId);

    if (!unit) {
      throw new NotFoundException(`Unit with ID ${id} not found`);
    }

    await this.unitRepository.delete(id, organizationId);
  }
}
