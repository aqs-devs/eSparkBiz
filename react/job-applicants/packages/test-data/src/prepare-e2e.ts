import { databaseDialect, mysqlDb, postgresDb } from '@job-applicants/server-core/db/kysely.connector';
import { seedE2e } from './seed-e2e.ts';

if (process.env['NODE_ENV'] !== 'test') {
    throw new Error('E2E preparation requires NODE_ENV=test.');
}

if (databaseDialect === 'mysql') {
    if (!mysqlDb) throw new Error('MySQL test database is not available.');
    await mysqlDb.deleteFrom('technologies').execute();
    await mysqlDb.deleteFrom('applicant').execute();
    await seedE2e();
    await mysqlDb.destroy();
} else {
    if (!postgresDb) throw new Error('PostgreSQL test database is not available.');
    await postgresDb.deleteFrom('technologies').execute();
    await postgresDb.deleteFrom('applicant').execute();
    await seedE2e();
    await postgresDb.destroy();
}
