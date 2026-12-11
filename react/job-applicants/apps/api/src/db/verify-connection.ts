import { sql } from 'kysely';
import { closeDb, databaseDialect, postgresDb } from '@job-applicants/server-core';

type ConnectionInfo = {
    databaseName: string;
    currentSchema: string | null;
    searchPath: string | null;
    serverVersion: string;
};

try {
    if (databaseDialect !== 'postgres' || !postgresDb) {
        throw new Error('Connection verification requires DB_DIALECT=postgres.');
    }

    const result = await sql<ConnectionInfo>`
        select
            current_database() as "databaseName",
            current_schema() as "currentSchema",
            current_setting('search_path') as "searchPath",
            current_setting('server_version') as "serverVersion"
    `.execute(postgresDb);

    const info = result.rows[0];

    if (!info) {
        throw new Error('The database verification query returned no rows.');
    }

    console.log(`Connected to PostgreSQL database: ${info.databaseName}`);
    console.log(`Current schema: ${info.currentSchema ?? '(none)'}`);
    console.log(`Search path: ${info.searchPath ?? '(none)'}`);
    console.log(`PostgreSQL version: ${info.serverVersion}`);
} finally {
    await closeDb();
}
