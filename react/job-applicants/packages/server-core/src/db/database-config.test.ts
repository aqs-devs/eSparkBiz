import assert from 'node:assert/strict';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { getDatabaseConfig } from './database-config.ts';

const validPostgresEnvironment = {
    DB_DIALECT: 'postgres',
    POSTGRES_DATABASE_URL:
        'postgres://avnadmin:secret@aqs-aqueous.k.aivencloud.com:24860/defaultdb',
    POSTGRES_CA_CERT_PATH: process.execPath,
};

test('selects PostgreSQL and defaults the search path to defaultdb', () => {
    const config = getDatabaseConfig(validPostgresEnvironment);

    assert.equal(config.dialect, 'postgres');
    assert.equal(config.url.hostname, 'aqs-aqueous.k.aivencloud.com');
    assert.equal(config.url.port, '24860');
    assert.equal(config.searchPath, 'defaultdb');
});

test('accepts the postgresql URL scheme', () => {
    const config = getDatabaseConfig({
        DB_DIALECT: 'postgres',
        POSTGRES_DATABASE_URL:
            'postgresql://avnadmin:secret@aqs-aqueous.k.aivencloud.com:24860/defaultdb',
        POSTGRES_CA_CERT_PATH: process.execPath,
    });

    assert.equal(config.url.protocol, 'postgresql:');
});

test('selects MySQL using its separate URL', () => {
    const config = getDatabaseConfig({
        DB_DIALECT: 'mysql',
        MYSQL_DATABASE_URL: 'mysql://root:secret@localhost:3307/job_applicants',
    });

    assert.equal(config.dialect, 'mysql');
    assert.equal(config.url.hostname, 'localhost');
    assert.equal(config.url.port, '3307');
    assert.equal(config.sslRequired, false);
});

test('uses the original MySQL CA path by default when SSL is required', () => {
    const config = getDatabaseConfig({
        DB_DIALECT: 'mysql',
        MYSQL_DATABASE_URL:
            'mysql://root:secret@localhost:3307/job_applicants?ssl-mode=REQUIRED',
    });

    assert.equal(config.sslRequired, true);
    assert.equal(
        config.sslCaPath,
        fileURLToPath(new URL('../../../../apps/api/certs/ca.pem', import.meta.url)),
    );
});

test('uses an explicitly configured MySQL CA path when provided', () => {

    const config = getDatabaseConfig({
        DB_DIALECT: 'mysql',
        MYSQL_DATABASE_URL:
            'mysql://root:secret@localhost:3307/job_applicants?ssl-mode=REQUIRED',
        MYSQL_CA_CERT_PATH: process.execPath,
    });

    assert.equal(config.sslRequired, true);
    assert.equal(config.sslCaPath, process.execPath);
});

test('keeps the legacy DATABASE_URL fallback for MySQL rollback', () => {
    const config = getDatabaseConfig({
        DB_DIALECT: 'mysql',
        DATABASE_URL: 'mysql://root:secret@localhost:3307/job_applicants',
    });

    assert.equal(config.dialect, 'mysql');
    assert.equal(config.url.hostname, 'localhost');
});

test('rejects an unsupported dialect', () => {
    assert.throws(
        () => getDatabaseConfig({ DB_DIALECT: 'sqlite' }),
        /DB_DIALECT must be either/,
    );
});

test('rejects missing dialect-specific credentials', () => {
    assert.throws(
        () => getDatabaseConfig({ DB_DIALECT: 'postgres' }),
        /POSTGRES_CA_CERT_PATH is required/,
    );

    assert.throws(
        () => getDatabaseConfig({ DB_DIALECT: 'mysql' }),
        /DATABASE_URL is required/,
    );
});

test('rejects a missing PostgreSQL CA certificate path', () => {
    assert.throws(
        () => getDatabaseConfig({
            ...validPostgresEnvironment,
            POSTGRES_CA_CERT_PATH: 'does-not-exist.pem',
        }),
        /does not exist or is not readable/,
    );
});

test('rejects a missing selected MySQL CA certificate path', () => {
    assert.throws(
        () => getDatabaseConfig({
            DB_DIALECT: 'mysql',
            MYSQL_DATABASE_URL:
                'mysql://root:secret@localhost:3307/job_applicants?ssl-mode=REQUIRED',
            MYSQL_CA_CERT_PATH: 'does-not-exist.pem',
        }),
        /MYSQL_CA_CERT_PATH does not exist or is not readable/,
    );
});

test('rejects an invalid PostgreSQL schema identifier', () => {
    assert.throws(
        () => getDatabaseConfig({
            ...validPostgresEnvironment,
            POSTGRES_SCHEMA: 'defaultdb;drop schema public',
        }),
        /valid unquoted PostgreSQL schema identifier/,
    );
});

test('rejects a URL with the wrong dialect protocol', () => {
    assert.throws(
        () => getDatabaseConfig({
            DB_DIALECT: 'postgres',
            POSTGRES_DATABASE_URL: 'mysql://user:secret@localhost:3306/app',
            POSTGRES_CA_CERT_PATH: process.execPath,
        }),
        /POSTGRES_DATABASE_URL must use one of the postgres:\/\/ or postgresql:\/\/ protocols/,
    );

    assert.throws(
        () => getDatabaseConfig({
            DB_DIALECT: 'mysql',
            MYSQL_DATABASE_URL: 'postgres://user:secret@localhost:5432/app',
        }),
        /MYSQL_DATABASE_URL must use one of the mysql:\/\/ protocols/,
    );
});
