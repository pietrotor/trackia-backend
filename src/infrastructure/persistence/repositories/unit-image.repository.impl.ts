import { Injectable } from '@nestjs/common';
import { eq, and, desc } from 'drizzle-orm';
import { UnitImageRepository } from '@domain/units/repositories/unit-image.repository';
import { UnitImage } from '@domain/units/entities/unit-image.entity';
import { DrizzleService } from '../drizzle/drizzle.service';
import { unitImages } from '../drizzle/schema/unit-image.schema';
import { UnitImageMapper } from '../drizzle/mappers/unit-image.mapper';

@Injectable()
export class DrizzleUnitImageRepository implements UnitImageRepository {
  constructor(private readonly drizzle: DrizzleService) {}

  async save(image: UnitImage): Promise<void> {
    const data = UnitImageMapper.toPersistence(image);

    await this.drizzle.db
      .insert(unitImages)
      .values(data)
      .onConflictDoUpdate({
        target: unitImages.id,
        set: {
          displayOrder: data.displayOrder,
          isPrimary: data.isPrimary,
          updatedAt: data.updatedAt,
        },
      });
  }

  async findById(
    id: string,
    organizationId: string,
  ): Promise<UnitImage | null> {
    const [result] = await this.drizzle.db
      .select()
      .from(unitImages)
      .where(
        and(
          eq(unitImages.id, id),
          eq(unitImages.organizationId, organizationId),
        ),
      );

    return result ? UnitImageMapper.toDomain(result) : null;
  }

  async findByUnitId(
    unitId: string,
    organizationId: string,
  ): Promise<UnitImage[]> {
    const results = await this.drizzle.db
      .select()
      .from(unitImages)
      .where(
        and(
          eq(unitImages.unitId, unitId),
          eq(unitImages.organizationId, organizationId),
        ),
      )
      .orderBy(desc(unitImages.isPrimary), unitImages.displayOrder);

    return results.map(UnitImageMapper.toDomain);
  }

  async delete(id: string, organizationId: string): Promise<void> {
    await this.drizzle.db
      .delete(unitImages)
      .where(
        and(eq(unitImages.id, id), eq(unitImages.organizationId, organizationId)),
      );
  }

  async countByUnitId(
    unitId: string,
    organizationId: string,
  ): Promise<number> {
    const results = await this.drizzle.db
      .select()
      .from(unitImages)
      .where(
        and(
          eq(unitImages.unitId, unitId),
          eq(unitImages.organizationId, organizationId),
        ),
      );

    return results.length;
  }

  async clearPrimaryFlags(
    unitId: string,
    organizationId: string,
  ): Promise<void> {
    await this.drizzle.db
      .update(unitImages)
      .set({ isPrimary: false, updatedAt: new Date() })
      .where(
        and(
          eq(unitImages.unitId, unitId),
          eq(unitImages.organizationId, organizationId),
        ),
      );
  }

  async updateMany(images: UnitImage[]): Promise<void> {
    for (const image of images) {
      await this.save(image);
    }
  }
}
