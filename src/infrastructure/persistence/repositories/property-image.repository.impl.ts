import { Injectable } from '@nestjs/common';
import { eq, and, desc } from 'drizzle-orm';
import { PropertyImageRepository } from '@domain/properties/repositories/property-image.repository';
import { PropertyImage } from '@domain/properties/entities/property-image.entity';
import { DrizzleService } from '../drizzle/drizzle.service';
import { propertyImages } from '../drizzle/schema/property-image.schema';
import { PropertyImageMapper } from '../drizzle/mappers/property-image.mapper';

@Injectable()
export class DrizzlePropertyImageRepository
  implements PropertyImageRepository
{
  constructor(private readonly drizzle: DrizzleService) {}

  async save(image: PropertyImage): Promise<void> {
    const data = PropertyImageMapper.toPersistence(image);

    await this.drizzle.db
      .insert(propertyImages)
      .values(data)
      .onConflictDoUpdate({
        target: propertyImages.id,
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
  ): Promise<PropertyImage | null> {
    const [result] = await this.drizzle.db
      .select()
      .from(propertyImages)
      .where(
        and(
          eq(propertyImages.id, id),
          eq(propertyImages.organizationId, organizationId),
        ),
      );

    return result ? PropertyImageMapper.toDomain(result) : null;
  }

  async findByPropertyId(
    propertyId: string,
    organizationId: string,
  ): Promise<PropertyImage[]> {
    const results = await this.drizzle.db
      .select()
      .from(propertyImages)
      .where(
        and(
          eq(propertyImages.propertyId, propertyId),
          eq(propertyImages.organizationId, organizationId),
        ),
      )
      .orderBy(desc(propertyImages.isPrimary), propertyImages.displayOrder);

    return results.map(PropertyImageMapper.toDomain);
  }

  async delete(id: string, organizationId: string): Promise<void> {
    await this.drizzle.db
      .delete(propertyImages)
      .where(
        and(
          eq(propertyImages.id, id),
          eq(propertyImages.organizationId, organizationId),
        ),
      );
  }

  async countByPropertyId(
    propertyId: string,
    organizationId: string,
  ): Promise<number> {
    const results = await this.drizzle.db
      .select()
      .from(propertyImages)
      .where(
        and(
          eq(propertyImages.propertyId, propertyId),
          eq(propertyImages.organizationId, organizationId),
        ),
      );

    return results.length;
  }

  async clearPrimaryFlags(
    propertyId: string,
    organizationId: string,
  ): Promise<void> {
    await this.drizzle.db
      .update(propertyImages)
      .set({ isPrimary: false, updatedAt: new Date() })
      .where(
        and(
          eq(propertyImages.propertyId, propertyId),
          eq(propertyImages.organizationId, organizationId),
        ),
      );
  }

  async updateMany(images: PropertyImage[]): Promise<void> {
    for (const image of images) {
      await this.save(image);
    }
  }
}
