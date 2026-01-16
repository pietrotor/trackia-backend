import { pgEnum } from 'drizzle-orm/pg-core';
import { doublePrecision } from 'drizzle-orm/pg-core';
import {
  pgTable,
  uuid,
  varchar,
  boolean,
  timestamp,
} from 'drizzle-orm/pg-core';
import { organizations } from './organization.schema';

export const propertyTypeEnum = pgEnum('property_type', [
  'RESIDENTIAL_BUILDING',
  'MIXED_USE_BUILDING',
  'COMMERCIAL_BUILDING',
  'HOUSE',
  'RESIDENTIAL_COMPLEX',
  'GATED_COMMUNITY',
  'COMMERCIAL_GALLERY',
  'WAREHOUSE_COMPLEX',
  'LAND',
  'LOT',
]);

export const properties = pgTable('property', {
  id: uuid('id').primaryKey().defaultRandom(),
  name: varchar('name', { length: 500 }).notNull(),
  description: varchar('description').notNull(),
  country: varchar('country').notNull(),
  city: varchar('city').notNull(),
  address: varchar('address').default(null),
  latitude: doublePrecision('latitude').default(null),
  longitude: doublePrecision('longitude').default(null),
  organizationId: uuid('organization_id')
    .notNull()
    .references(() => organizations.id, { onDelete: 'cascade' }),
  type: propertyTypeEnum('type').notNull(),
  isActive: boolean('is_active').notNull().default(true),
  deleted: boolean('deleted').notNull().default(false),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at')
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date()),
});

export type PropertySchema = typeof properties.$inferSelect;
export type NewPropertySchema = typeof properties.$inferInsert;
