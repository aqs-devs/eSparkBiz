import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
    normalizeMysqlInsertId,
    normalizePostgresReturnedId,
} from './repository-id.ts';

test('normalizes a MySQL insert ID', () => {
    assert.equal(normalizeMysqlInsertId(501620n), 501620);
});

test('rejects a missing MySQL insert ID', () => {
    assert.throws(
        () => normalizeMysqlInsertId(undefined),
        /MySQL insert did not return an insert ID/,
    );
});

test('normalizes a PostgreSQL RETURNING BIGINT string', () => {
    assert.equal(normalizePostgresReturnedId({ id: '501620' }), 501620);
});

test('rejects a missing PostgreSQL returned ID', () => {
    assert.throws(
        () => normalizePostgresReturnedId(undefined),
        /PostgreSQL insert did not return an applicant row/,
    );
});

test('rejects an unsafe PostgreSQL BIGINT string', () => {
    assert.throws(
        () => normalizePostgresReturnedId({ id: '9007199254740992' }),
        /outside the supported safe range/,
    );
});
