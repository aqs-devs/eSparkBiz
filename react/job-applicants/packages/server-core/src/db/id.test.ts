import assert from 'node:assert/strict';
import { test } from 'node:test';
import { normalizeDatabaseId } from './id.ts';

test('normalizes positive PostgreSQL BIGINT strings', () => {
    assert.equal(normalizeDatabaseId('1'), 1);
    assert.equal(normalizeDatabaseId('501620'), 501620);
    assert.equal(normalizeDatabaseId('9007199254740991'), Number.MAX_SAFE_INTEGER);
});

test('rejects zero and negative IDs', () => {
    assert.throws(() => normalizeDatabaseId('0'), /supported safe range/);
    assert.throws(() => normalizeDatabaseId('-1'), /positive integer/);
});

test('rejects IDs outside JavaScript safe integer range', () => {
    assert.throws(
        () => normalizeDatabaseId('9007199254740992'),
        /outside the supported safe range/,
    );
});

test('rejects invalid database IDs', () => {
    assert.throws(() => normalizeDatabaseId('invalid'), /positive integer/);
    assert.throws(() => normalizeDatabaseId(1.5), /positive integer/);
    assert.throws(() => normalizeDatabaseId(NaN), /positive integer/);
    assert.throws(() => normalizeDatabaseId(Infinity), /positive integer/);
    assert.throws(
        () => normalizeDatabaseId(Number.MAX_SAFE_INTEGER + 1),
        /outside the supported safe range/,
    );
    assert.throws(() => normalizeDatabaseId(''), /positive integer/);
    assert.throws(() => normalizeDatabaseId('1.5'), /positive integer/);
});
