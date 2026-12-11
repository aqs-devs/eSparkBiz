import { sql } from 'drizzle-orm';
import {
    bigint,
    date,
    index,
    pgSchema,
    primaryKey,
    timestamp,
    unique,
    varchar,
} from 'drizzle-orm/pg-core';

const defaultdb = pgSchema('defaultdb');

export const gender = defaultdb.enum('applicant_gender_enum', ['male', 'female', 'other']);
export const relationshipStatus = defaultdb.enum('applicant_relationship_status_enum', ['single', 'committed']);
export const proficiency = defaultdb.enum('technologies_proficiency_enum', ['beginner', 'intermediate', 'expert']);

export const applicant = defaultdb.table(
    'applicant',
    {
        id: bigint('id', { mode: 'bigint' })
            .default(sql`nextval('defaultdb.applicant_id_seq'::regclass)`)
            .notNull(),
        firstName: varchar('first_name', { length: 20 }).notNull(),
        lastName: varchar('last_name', { length: 20 }).notNull(),
        designation: varchar('designation', { length: 30 }).default('Intern').notNull(),
        fullAddress: varchar('full_address', { length: 255 }),
        email: varchar('email', { length: 100 }),
        phone: varchar('phone', { length: 20 }).notNull(),
        country: varchar('country', { length: 2 }),
        city: varchar('city', { length: 50 }),
        state: varchar('state', { length: 10 }),
        gender: gender('gender').notNull(),
        zipCode: varchar('zip_code', { length: 20 }),
        relationshipStatus: relationshipStatus('relationship_status'),
        dob: date('dob', { mode: 'string' }).notNull(),
        createdAt: timestamp('created_at', { withTimezone: true, mode: 'string' }).default(sql`CURRENT_TIMESTAMP`).notNull(),
        deletedAt: timestamp('deleted_at', { withTimezone: true, mode: 'string' }),
    },
    (table) => [
        primaryKey({ columns: [table.id], name: 'applicant_id' }),
        unique('phone').on(table.phone),
        unique('email').on(table.email),
        index('idx_applicant_last_name').on(table.lastName),
    ],
);

export const technologies = defaultdb.table(
    'technologies',
    {
        id: bigint('id', { mode: 'bigint' })
            .default(sql`nextval('defaultdb.technologies_id_seq'::regclass)`)
            .notNull(),
        applicantId: bigint('applicant_id', { mode: 'bigint' }).notNull().references(() => applicant.id),
        label: varchar('label', { length: 50 }).notNull(),
        proficiency: proficiency('proficiency'),
        createdAt: timestamp('created_at', { withTimezone: true, mode: 'string' }).default(sql`CURRENT_TIMESTAMP`),
        updatedAt: timestamp('updated_at', { withTimezone: true, mode: 'string' }).default(sql`CURRENT_TIMESTAMP`),
        deletedAt: timestamp('deleted_at', { withTimezone: true, mode: 'string' }),
    },
    (table) => [
        primaryKey({ columns: [table.id], name: 'technologies_id' }),
        unique('applicant_id').on(table.applicantId, table.label),
        index('idx_technologies_applicant_id').on(table.applicantId),
    ],
);
