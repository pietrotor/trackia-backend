import { Injectable } from '@nestjs/common';

import { DrizzleService } from '../drizzle/drizzle.service';
import { properties } from '../drizzle/schema';

import { and, eq, or, ilike, count } from 'drizzle-orm';
import {
  CreatePropertyData,
  PropertyRepository,
  FindAllPropertiesOptions,
  PaginatedProperties,
} from '@domain/properties/repositories/property.repository';
import { Property } from '@domain/properties/entities/property.entity';
import { PropertyMapper } from '../drizzle/mappers/property.mapper';

@Injectable()
export class DrizzlePropertyRepository implements PropertyRepository {
  constructor(private readonly drizzle: DrizzleService) {}

  async create(propertyData: CreatePropertyData): Promise<Property> {
    const [created] = await this.drizzle.db
      .insert(properties)
      .values({
        name: propertyData.name,
        description: propertyData.description,
        city: propertyData.city,
        country: propertyData.country,
        type: propertyData.type,
        address: propertyData.address,
        latitude: propertyData.latitude,
        longitude: propertyData.longitude,
        organizationId: propertyData.organizationId,
        isActive: propertyData.isActive,
      })
      .returning();

    return PropertyMapper.toDomain(created);
  }

  async findById(id: string, organizationId: string): Promise<Property | null> {
    const [property] = await this.drizzle.db
      .select()
      .from(properties)
      .where(
        and(
          eq(properties.id, id),
          eq(properties.organizationId, organizationId),
          eq(properties.deleted, false),
        ),
      )
      .limit(1);

    if (!property) return null;

    return PropertyMapper.toDomain(property);
  }

  async findAll(
    options: FindAllPropertiesOptions,
  ): Promise<PaginatedProperties> {
    const { organizationId, page = 1, limit = 10, search, type } = options;

    // Build WHERE conditions
    const conditions = [
      eq(properties.organizationId, organizationId),
      eq(properties.deleted, false),
    ];

    // Add search filter (searches in name, description, city, country)
    if (search) {
      conditions.push(
        or(
          ilike(properties.name, `%${search}%`),
          ilike(properties.description, `%${search}%`),
          ilike(properties.city, `%${search}%`),
          ilike(properties.country, `%${search}%`),
        ),
      );
    }

    // Add type filter
    if (type) {
      conditions.push(eq(properties.type, type));
    }

    const whereClause = and(...conditions);

    // Get total count
    const [{ value: total }] = await this.drizzle.db
      .select({ value: count() })
      .from(properties)
      .where(whereClause);

    // Calculate offset
    const offset = (page - 1) * limit;

    // Get paginated results
    const result = await this.drizzle.db
      .select()
      .from(properties)
      .where(whereClause)
      .limit(limit)
      .offset(offset)
      .orderBy(properties.createdAt);

    const data = result.map(PropertyMapper.toDomain);
    const totalPages = Math.ceil(total / limit);

    return {
      data,
      total,
      page,
      limit,
      totalPages,
    };
  }

  async update(
    id: string,
    propertyData: Partial<Property>,
    organizationId: string,
  ): Promise<Property> {
    const updateData: any = {};

    if (propertyData.name !== undefined) updateData.name = propertyData.name;
    if (propertyData.description !== undefined)
      updateData.description = propertyData.description;
    if (propertyData.address !== undefined)
      updateData.address = propertyData.address;
    if (propertyData.city !== undefined) updateData.city = propertyData.city;
    if (propertyData.country !== undefined)
      updateData.country = propertyData.country;
    if (propertyData.latitude !== undefined)
      updateData.latitude = propertyData.latitude;
    if (propertyData.longitude !== undefined)
      updateData.longitude = propertyData.longitude;
    if (propertyData.type !== undefined) updateData.type = propertyData.type;
    if (propertyData.isActive !== undefined)
      updateData.isActive = propertyData.isActive;

    const [updated] = await this.drizzle.db
      .update(properties)
      .set(updateData)
      .where(
        and(
          eq(properties.id, id),
          eq(properties.organizationId, organizationId),
        ),
      )
      .returning();

    return PropertyMapper.toDomain(updated);
  }

  async delete(id: string, organizationId: string): Promise<void> {
    await this.drizzle.db
      .delete(properties)
      .where(
        and(
          eq(properties.id, id),
          eq(properties.organizationId, organizationId),
        ),
      );
  }
}
