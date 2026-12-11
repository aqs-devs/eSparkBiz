import { normalizeDatabaseId } from '../../db/id.ts';

export function normalizeMysqlInsertId(insertId: bigint | number | undefined): number {
    if (insertId === undefined) {
        throw new Error('MySQL insert did not return an insert ID.');
    }

    return normalizeDatabaseId(insertId);
}

export function normalizePostgresReturnedId(
    row: { id: string } | undefined,
): number {
    if (!row) {
        throw new Error('PostgreSQL insert did not return an applicant row.');
    }

    return normalizeDatabaseId(row.id);
}
