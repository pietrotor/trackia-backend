import { UnitStatusHistory } from '@domain/units/entities/unit-status-history.entity';
import { UnitStatus } from '@domain/units/entities/unit.entity';
import { UnitStatusHistorySchema } from '../schema/unit-status-history.schema';

export class UnitStatusHistoryMapper {
  static toDomain(schema: UnitStatusHistorySchema): UnitStatusHistory {
    return new UnitStatusHistory({
      id: schema.id,
      unitId: schema.unitId,
      status: schema.status as UnitStatus,
      previousStatus: schema.previousStatus as UnitStatus | null,
      changedBy: schema.changedBy,
      changedAt: schema.changedAt,
      notes: schema.notes,
    });
  }
}
