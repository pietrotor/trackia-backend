import {
  pgTable,
  uuid,
  varchar,
  boolean,
  timestamp,
  doublePrecision,
  jsonb,
  pgEnum,
  index,
} from 'drizzle-orm/pg-core';
import { organizations } from './organization.schema';
import { properties } from './property.schema';

export const unitTypeEnum = pgEnum('unit_type', [
  'RESIDENTIAL',
  'COMMERCIAL',
  'OFFICE',
  'WAREHOUSE',
  'LAND',
  'RETAIL',
  'OTHER',
]);

export const unitStatusEnum = pgEnum('unit_status', [
  'AVAILABLE',
  'OCCUPIED',
  'MAINTENANCE',
  'RESERVED',
  'INACTIVE',
  'UNDER_RENOVATION',
]);

export const units = pgTable(
  'unit',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    name: varchar('name', { length: 255 }).notNull(),
    description: varchar('description'),

    // Foreign Keys
    organizationId: uuid('organization_id')
      .notNull()
      .references(() => organizations.id, { onDelete: 'cascade' }),
    propertyId: uuid('property_id')
      .notNull()
      .references(() => properties.id, { onDelete: 'cascade' }),

    // Physical Attributes
    floor: varchar('floor', { length: 50 }),
    type: unitTypeEnum('type').notNull(),
    currentStatus: unitStatusEnum('current_status')
      .notNull()
      .default('AVAILABLE'),

    // Metrics
    totalArea: doublePrecision('total_area').notNull(),
    rentPrice: doublePrecision('rent_price').notNull(),
    rentCurrency: varchar('rent_currency', { length: 3 })
      .notNull()
      .default('Bs'),

    // Optimized Nullable Columns for Filtering
    bedrooms: doublePrecision('bedrooms'),
    bathrooms: doublePrecision('bathrooms'),

    // Flexible Metadata
    features: jsonb('features').default({}),

    // Audit
    isActive: boolean('is_active').notNull().default(true),
    deleted: boolean('deleted').notNull().default(false),
    createdAt: timestamp('created_at').notNull().defaultNow(),
    updatedAt: timestamp('updated_at')
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date()),
  },
  (table) => {
    return {
      organizationIdIdx: index('unit_organization_id_idx').on(
        table.organizationId,
      ),
      propertyIdIdx: index('unit_property_id_idx').on(table.propertyId),
    };
  },
);

export type UnitSchema = typeof units.$inferSelect;
export type NewUnitSchema = typeof units.$inferInsert;
