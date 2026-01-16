import { Injectable } from '@nestjs/common';
import { DrizzleService } from '../drizzle/drizzle.service';
import { units } from '../drizzle/schema';
import { and, eq, or, ilike, count } from 'drizzle-orm';
import {
  UnitRepository,
  FindUnitsByPropertyOptions,
  PaginatedUnits,
} from '@domain/units/repositories/unit.repository';
import { Unit } from '@domain/units/entities/unit.entity';
import { UnitMapper } from '../drizzle/mappers/unit.mapper';

@Injectable()
export class DrizzleUnitRepository implements UnitRepository {
  constructor(private readonly drizzle: DrizzleService) {}

  async save(unit: Unit): Promise<void> {
    // Upsert implementation
    await this.drizzle.db
      .insert(units)
      .values({
        id: unit.id, // Explicit ID for upsert
        organizationId: unit.organizationId,
        propertyId: unit.propertyId,
        name: unit.name,
        description: unit.description,
        floor: unit.floor,
        type: unit.type as any,
        currentStatus: unit.currentStatus as any,
        rentPrice: unit.rentPrice,
        rentCurrency: unit.rentCurrency,
        totalArea: unit.totalArea,
        bedrooms: unit.bedrooms,
        bathrooms: unit.bathrooms,
        features: unit.features as any, // JSONB
        isActive: unit.isActive,
        deleted: unit.deleted,
        createdAt: unit.createdAt,
        updatedAt: unit.updatedAt,
      })
      .onConflictDoUpdate({
        target: units.id,
        set: {
          name: unit.name,
          description: unit.description,
          floor: unit.floor,
          type: unit.type as any,
          currentStatus: unit.currentStatus as any,
          rentPrice: unit.rentPrice,
          rentCurrency: unit.rentCurrency,
          totalArea: unit.totalArea,
          bedrooms: unit.bedrooms,
          bathrooms: unit.bathrooms,
          features: unit.features as any,
          isActive: unit.isActive,
          deleted: unit.deleted,
          updatedAt: new Date(),
        },
      });
  }

  async findById(id: string, organizationId: string): Promise<Unit | null> {
    const [result] = await this.drizzle.db
      .select()
      .from(units)
      .where(
        and(
          eq(units.id, id),
          eq(units.organizationId, organizationId),
          eq(units.deleted, false),
        ),
      )
      .limit(1);

    if (!result) return null;
    return UnitMapper.toDomain(result);
  }

  async findByPropertyId(
    options: FindUnitsByPropertyOptions,
  ): Promise<PaginatedUnits> {
    const {
      propertyId,
      organizationId,
      page = 1,
      limit = 10,
      search,
      type,
      status,
    } = options;

    // Build WHERE conditions
    const conditions = [
      eq(units.propertyId, propertyId),
      eq(units.organizationId, organizationId),
      eq(units.deleted, false),
    ];

    // Add search filter (searches in name and description)
    if (search) {
      conditions.push(
        or(ilike(units.name, `%${search}%`), ilike(units.description, `%${search}%`)),
      );
    }

    // Add type filter
    if (type) {
      conditions.push(eq(units.type, type));
    }

    // Add status filter
    if (status) {
      conditions.push(eq(units.currentStatus, status));
    }

    const whereClause = and(...conditions);

    // Get total count
    const [{ value: total }] = await this.drizzle.db
      .select({ value: count() })
      .from(units)
      .where(whereClause);

    // Calculate offset
    const offset = (page - 1) * limit;

    // Get paginated results
    const results = await this.drizzle.db
      .select()
      .from(units)
      .where(whereClause)
      .limit(limit)
      .offset(offset)
      .orderBy(units.createdAt);

    const data = results.map(UnitMapper.toDomain);
    const totalPages = Math.ceil(total / limit);

    return {
      data,
      total,
      page,
      limit,
      totalPages,
    };
  }

  async findByOrganizationId(organizationId: string): Promise<Unit[]> {
    const results = await this.drizzle.db
      .select()
      .from(units)
      .where(
        and(eq(units.organizationId, organizationId), eq(units.deleted, false)),
      );

    return results.map(UnitMapper.toDomain);
  }

  async delete(id: string, organizationId: string): Promise<void> {
    await this.drizzle.db
      .update(units)
      .set({ deleted: true, updatedAt: new Date() })
      .where(and(eq(units.id, id), eq(units.organizationId, organizationId)));
  }
}
