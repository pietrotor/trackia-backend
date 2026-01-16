import { Injectable } from '@nestjs/common';
import { DrizzleService } from '../drizzle/drizzle.service';
import { unitStatusHistory } from '../drizzle/schema';
import { eq } from 'drizzle-orm';
import { UnitStatusHistoryRepository } from '@domain/units/repositories/unit-status-history.repository';
import { UnitStatusHistory } from '@domain/units/entities/unit-status-history.entity';
import { UnitStatusHistoryMapper } from '../drizzle/mappers/unit-status-history.mapper';

@Injectable()
export class DrizzleUnitStatusHistoryRepository
  implements UnitStatusHistoryRepository
{
  constructor(private readonly drizzle: DrizzleService) {}

  async save(history: UnitStatusHistory): Promise<void> {
    await this.drizzle.db.insert(unitStatusHistory).values({
      id: history.id,
      unitId: history.unitId,
      status: history.status as any,
      previousStatus: history.previousStatus as any,
      changedBy: history.changedBy,
      changedAt: history.changedAt,
      notes: history.notes,
    });
  }

  async findByUnitId(unitId: string): Promise<UnitStatusHistory[]> {
    const results = await this.drizzle.db
      .select()
      .from(unitStatusHistory)
      .where(eq(unitStatusHistory.unitId, unitId))
      .orderBy(unitStatusHistory.changedAt);

    return results.map(UnitStatusHistoryMapper.toDomain);
  }
}
