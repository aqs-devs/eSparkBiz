import { defineConfig } from 'drizzle-kit';
import fs from 'node:fs';

const databaseUrl = process.env['POSTGRES_DATABASE_URL'];
const certificatePath = process.env['POSTGRES_CA_CERT_PATH'];

if (!databaseUrl) {
    throw new Error('POSTGRES_DATABASE_URL is required for Drizzle PostgreSQL tooling.');
}

if (!certificatePath) {
    throw new Error('POSTGRES_CA_CERT_PATH is required for Drizzle PostgreSQL tooling.');
}

export default defineConfig({
    dialect: 'postgresql',
    schema: './src/db/schema.ts',
    out: './migrations-postgres',
    schemaFilter: ['defaultdb'],
    tablesFilter: ['applicant', 'technologies'],
    migrations: {
        table: '__drizzle_migrations',
        schema: 'defaultdb',
    },
    dbCredentials: {
        url: databaseUrl,
        ssl: {
            ca: fs.readFileSync(certificatePath),
            rejectUnauthorized: true,
        },
    },
});
