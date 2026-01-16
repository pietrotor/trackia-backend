import { pgTable, uuid, varchar, timestamp } from 'drizzle-orm/pg-core';
import { units, unitStatusEnum } from './unit.schema';
import { users } from './user.schema';

export const unitStatusHistory = pgTable('unit_status_history', {
  id: uuid('id').primaryKey().defaultRandom(),
  unitId: uuid('unit_id')
    .notNull()
    .references(() => units.id, { onDelete: 'cascade' }),
  status: unitStatusEnum('status').notNull(),
  previousStatus: unitStatusEnum('previous_status'),
  changedBy: uuid('changed_by')
    .notNull()
    .references(() => users.id, { onDelete: 'restrict' }),
  changedAt: timestamp('changed_at').notNull().defaultNow(),
  notes: varchar('notes', { length: 1000 }),
});

export type UnitStatusHistorySchema = typeof unitStatusHistory.$inferSelect;
export type NewUnitStatusHistorySchema = typeof unitStatusHistory.$inferInsert;
