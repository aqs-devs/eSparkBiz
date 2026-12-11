import fs from 'node:fs';
import { fileURLToPath } from 'node:url';

export type DatabaseDialect = 'mysql' | 'postgres';

export type DatabaseEnvironment = Record<string, string | undefined>;

export type DatabaseConfig =
    | {
          dialect: 'mysql';
          url: URL;
          sslCaPath?: string;
          sslRequired: boolean;
      }
    | {
          dialect: 'postgres';
          url: URL;
          sslCaPath: string;
          sslRequired: false;
          searchPath: string;
      };

function requiredEnvironment(
    environment: DatabaseEnvironment,
    name: string,
): string {
    const value = environment[name]?.trim();

    if (!value) {
        throw new Error(`${name} is required.`);
    }

    return value;
}

function parseDatabaseUrl(value: string, name: string): URL {
    let url: URL;

    try {
        url = new URL(value);
    } catch {
        throw new Error(`${name} must be a valid database URL.`);
    }

    if (!url.hostname || !url.username || !url.pathname.slice(1)) {
        throw new Error(`${name} must include a host, username, and database name.`);
    }

    return url;
}

function validatePostgresSchema(value: string): string {
    if (!/^[A-Za-z_][A-Za-z0-9_]*$/.test(value)) {
        throw new Error(
            'POSTGRES_SCHEMA must be a valid unquoted PostgreSQL schema identifier.',
        );
    }

    return value;
}

function validateProtocol(
    url: URL,
    expectedProtocols: readonly string[],
    name: string,
): URL {
    if (!expectedProtocols.includes(url.protocol)) {
        throw new Error(
            `${name} must use one of the ${expectedProtocols
                .map((protocol) => `${protocol.slice(0, -1)}://`)
                .join(' or ')} protocols.`,
        );
    }

    return url;
}

function validateCertificatePath(path: string, environmentVariable: string): string {
    try {
        fs.accessSync(path, fs.constants.R_OK);
    } catch {
        throw new Error(
            `${environmentVariable} does not exist or is not readable: ${path}`,
        );
    }

    return path;
}

const defaultMysqlCaPath = fileURLToPath(
    new URL('../../../../apps/api/certs/ca.pem', import.meta.url),
);

export function getDatabaseConfig(
    environment: DatabaseEnvironment = process.env,
): DatabaseConfig {
    const dialect = environment['DB_DIALECT']?.trim() || 'mysql';

    if (dialect !== 'mysql' && dialect !== 'postgres') {
        throw new Error(
            `DB_DIALECT must be either "mysql" or "postgres"; received "${dialect}".`,
        );
    }

    if (dialect === 'mysql') {
        const urlVariable = environment['MYSQL_DATABASE_URL']
            ? 'MYSQL_DATABASE_URL'
            : 'DATABASE_URL';
        const url = validateProtocol(
            parseDatabaseUrl(requiredEnvironment(environment, urlVariable), urlVariable),
            ['mysql:'],
            urlVariable,
        );
        const sslRequired = url.searchParams.get('ssl-mode')?.toUpperCase() === 'REQUIRED';
        const sslCaPath =
            environment['MYSQL_CA_CERT_PATH']?.trim() || defaultMysqlCaPath;

        if (sslRequired) validateCertificatePath(sslCaPath, 'MYSQL_CA_CERT_PATH');

        return {
            dialect,
            url,
            sslCaPath,
            sslRequired,
        };
    }

    const sslCaPath = requiredEnvironment(environment, 'POSTGRES_CA_CERT_PATH');

    validateCertificatePath(sslCaPath, 'POSTGRES_CA_CERT_PATH');

    const url = validateProtocol(
        parseDatabaseUrl(
            requiredEnvironment(environment, 'POSTGRES_DATABASE_URL'),
            'POSTGRES_DATABASE_URL',
        ),
        ['postgres:', 'postgresql:'],
        'POSTGRES_DATABASE_URL',
    );

    return {
        dialect,
        url,
        sslCaPath,
        sslRequired: false,
        searchPath: validatePostgresSchema(
            environment['POSTGRES_SCHEMA']?.trim() || 'defaultdb',
        ),
    };
}
