import {
  boolean,
  pgEnum,
  pgTable,
  timestamp,
  uuid,
  varchar,
  decimal,
  date,
} from 'drizzle-orm/pg-core';
import { DocumentType } from '@domain/tenant/value-objects/document-type.vo';
import { organizations } from './organization.schema';

// Document Type Enum - Derived from domain enum
export const documentTypeEnum = pgEnum('document_type', [
  DocumentType.IDENTITY_DOCUMENT,
  DocumentType.PASSPORT,
  DocumentType.DRIVER_LICENSE,
] as const);

// Tenant Table
export const tenants = pgTable('tenant', {
  id: uuid('id').primaryKey().defaultRandom(),
  organizationId: uuid('organization_id')
    .notNull()
    .references(() => organizations.id, { onDelete: 'restrict' }),
  firstName: varchar('first_name', { length: 255 }).notNull(),
  lastName: varchar('last_name', { length: 255 }).notNull(),
  documentType: documentTypeEnum('document_type').notNull(),
  documentNumber: varchar('document_number', { length: 100 }).notNull(),
  phoneNumber: varchar('phone_number', { length: 50 }).notNull(),
  dateOfBirth: date('date_of_birth'),
  nationality: varchar('nationality', { length: 100 }),
  email: varchar('email', { length: 255 }),
  taxNumber: varchar('tax_number', { length: 100 }),
  taxName: varchar('tax_name', { length: 255 }),
  companyName: varchar('company_name', { length: 255 }),
  city: varchar('city', { length: 100 }),
  country: varchar('country', { length: 100 }),
  referenceAddresLine: varchar('reference_addres_line', { length: 500 }),
  isActive: boolean('is_active').notNull().default(true),
  deleted: boolean('deleted').notNull().default(false),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at')
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date()),
});

// Tenant Reference Contact Table (1:N relationship)
export const tenantReferenceContacts = pgTable('tenant_reference_contact', {
  id: uuid('id').primaryKey().defaultRandom(),
  tenantId: uuid('tenant_id')
    .notNull()
    .references(() => tenants.id, { onDelete: 'cascade' }),
  fullName: varchar('full_name', { length: 255 }).notNull(),
  phone: varchar('phone', { length: 50 }).notNull(),
  address: varchar('address', { length: 500 }),
  latitude: decimal('latitude', { precision: 10, scale: 7 }),
  longitude: decimal('longitude', { precision: 10, scale: 7 }),
  description: varchar('description', { length: 500 }),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at')
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date()),
});

export type TenantSchema = typeof tenants.$inferSelect;
export type NewTenantSchema = typeof tenants.$inferInsert;

export type ReferenceContactSchema =
  typeof tenantReferenceContacts.$inferSelect;
export type NewReferenceContactSchema =
  typeof tenantReferenceContacts.$inferInsert;
