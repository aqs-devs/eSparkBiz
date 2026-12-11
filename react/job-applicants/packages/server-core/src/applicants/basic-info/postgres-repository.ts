import type { CreateBasicInfo, UpdateBasicInfo } from '@job-applicants/schemas';
import type { ApplicantColumn } from '@job-applicants/shared';
import { sql, type Kysely, type Selectable } from 'kysely';
import type { DB } from '../../db/db-types.postgres.js';
import { normalizeDatabaseId } from '../../db/id.js';
import { toApplicantInsert, toApplicantUpdate } from './mapper.js';
import type { ApplicantDistinctColumn, ApplicantRepository, ApplicantRepositoryRow } from './repository-contract.js';
import AppError from '@job-applicants/server-core/errors/AppError';
import { ErrorCode } from '@job-applicants/schemas';
import { isApplicantColumn } from './repository-validation.js';
import { rethrowDatabaseError } from './repository-errors.js';

export function createPostgresApplicantRepository(database: Kysely<DB>): ApplicantRepository {
    const row = (value: Selectable<DB['applicant']>): ApplicantRepositoryRow => ({
        id: normalizeDatabaseId(value.id),
        firstName: value.firstName,
        lastName: value.lastName,
        designation: value.designation,
        email: value.email,
        phone: value.phone,
        fullAddress: value.fullAddress,
        zipCode: value.zipCode,
        city: value.city,
        state: value.state,
        country: value.country,
        gender: value.gender,
        relationshipStatus: value.relationshipStatus,
        dob: value.dob,
        createdAt: value.createdAt,
        deletedAt: value.deletedAt,
    });
    const filtered = (params: { filters?: Partial<Record<ApplicantColumn, string[]>>; dob_from?: string; dob_to?: string }) => {
        let query = database.selectFrom('applicant').where('deletedAt', 'is', null);
        if (params.filters) for (const [column, values] of Object.entries(params.filters)) if (isApplicantColumn(column) && values?.length) query = query.where(column, 'in', values);
        if (params.dob_from) query = query.where('dob', '>=', params.dob_from);
        if (params.dob_to) query = query.where('dob', '<=', params.dob_to);
        return query;
    };
    const missing = (id: number, deleted = false) => new AppError({ code: ErrorCode.NOT_FOUND, message: `${deleted ? 'Deleted ' : ''}applicant ${id} not found.` });
    const findById = async (id: number) => {
        const normalizedId = normalizeDatabaseId(id);
        const result = await database.selectFrom('applicant').selectAll().where('id', '=', String(normalizedId)).where('deletedAt', 'is', null).executeTakeFirst();
        return result && row(result);
    };
    const findByIdOrThrow = async (id: number) => {
        const result = await findById(id);
        if (!result) throw missing(id);
        return result;
    };
    return {
        async findAll({ pageSize, offset, sortOn = 'id', order = 'asc', ...params }) { const safeSortOn = isApplicantColumn(sortOn) ? sortOn : 'id'; return (await filtered(params).selectAll().orderBy(safeSortOn, order).limit(pageSize).offset(offset).execute()).map(row); },
        async findDistinct(column: ApplicantDistinctColumn) {
            const values = await filtered({}).select(column).distinct().orderBy(column).execute();
            return values.map((value) => ({ [column]: value[column] }));
        },
        async getCount(params) { return filtered(params).select((eb) => eb.fn.countAll().as('count')).executeTakeFirstOrThrow(); },
        findById,
        findByIdOrThrow,
        async insert(body) { try { const result = await database.insertInto('applicant').values(toApplicantInsert(body)).returning('id').executeTakeFirst(); if (!result) throw new Error('PostgreSQL insert did not return an ID.'); return normalizeDatabaseId(result.id); } catch (error) { rethrowDatabaseError(error); } },
        async insertMany(bodies) { if (bodies.length) try { await database.insertInto('applicant').values(bodies.map(toApplicantInsert)).execute(); } catch (error) { rethrowDatabaseError(error); } },
        async update(id, body) { const normalizedId = normalizeDatabaseId(id); try { const result = await database.updateTable('applicant').set(toApplicantUpdate(body)).where('id', '=', String(normalizedId)).where('deletedAt', 'is', null).executeTakeFirst(); if (result.numUpdatedRows === 0n) throw missing(normalizedId); return findByIdOrThrow(normalizedId); } catch (error) { rethrowDatabaseError(error); } },
        async softDelete(id) { const normalizedId = normalizeDatabaseId(id); const result = await database.updateTable('applicant').set({ deletedAt: sql`CURRENT_TIMESTAMP` }).where('id', '=', String(normalizedId)).where('deletedAt', 'is', null).executeTakeFirst(); if (result.numUpdatedRows === 0n) throw missing(normalizedId); },
        async restore(id) { const normalizedId = normalizeDatabaseId(id); const result = await database.updateTable('applicant').set({ deletedAt: null }).where('id', '=', String(normalizedId)).where('deletedAt', 'is not', null).executeTakeFirst(); if (result.numUpdatedRows === 0n) throw missing(normalizedId, true); },
    };
}
