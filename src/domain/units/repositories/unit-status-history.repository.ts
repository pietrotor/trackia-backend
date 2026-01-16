import { UnitStatusHistory } from '../entities/unit-status-history.entity';

export interface UnitStatusHistoryRepository {
  save(history: UnitStatusHistory): Promise<void>;
  findByUnitId(unitId: string): Promise<UnitStatusHistory[]>;
}

export const UNIT_STATUS_HISTORY_REPOSITORY = 'UnitStatusHistoryRepository';
