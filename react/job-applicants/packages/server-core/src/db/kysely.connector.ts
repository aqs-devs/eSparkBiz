import {
    CamelCasePlugin,
    DeduplicateJoinsPlugin,
    HandleEmptyInListsPlugin,
    Kysely,
    MysqlDialect,
    PostgresDialect,
    replaceWithNoncontingentExpression,
} from 'kysely';
import { createPool, type Pool as MysqlPoolType } from 'mysql2';
import { Pool as PostgresPool, TypeOverrides, types as postgresTypes } from 'pg';
import fs from 'node:fs';
import type { DB as MysqlDB } from './db-types.mysql.js';
import type { DB as PostgresDB } from './db-types.postgres.js';
import { getDatabaseConfig } from './database-config.js';

const config = getDatabaseConfig();

function readCertificate(path: string): Buffer {
    return fs.readFileSync(path);
}

function plugins() {
    return [
        new CamelCasePlugin(),
        new HandleEmptyInListsPlugin({ strategy: replaceWithNoncontingentExpression }),
        new DeduplicateJoinsPlugin(),
    ];
}

const mysqlPool: MysqlPoolType | undefined = config.dialect === 'mysql'
    ? createPool({
          host: config.url.hostname,
          port: config.url.port ? Number(config.url.port) : 3306,
          user: decodeURIComponent(config.url.username),
          password: decodeURIComponent(config.url.password),
          database: decodeURIComponent(config.url.pathname.slice(1)),
          ...(config.sslRequired
              ? config.sslCaPath
                  ? {
                        ssl: {
                            ca: readCertificate(config.sslCaPath),
                            rejectUnauthorized: true,
                        },
                    }
                  : (() => { throw new Error('MySQL SSL requires a CA certificate path.'); })()
              : {}),
          typeCast(field, next) {
              if (
                  field.type === 'DATE' ||
                  field.type === 'DATETIME' ||
                  field.type === 'TIMESTAMP'
              ) {
                  return field.string();
              }

              return next();
          },
      })
    : undefined;

const postgresPool = config.dialect === 'postgres'
    ? new PostgresPool({
          host: config.url.hostname,
          port: config.url.port ? Number(config.url.port) : 5432,
          user: decodeURIComponent(config.url.username),
          password: decodeURIComponent(config.url.password),
          database: decodeURIComponent(config.url.pathname.slice(1)),
          options: `-c search_path=${config.searchPath}`,
          ssl: {
              ca: readCertificate(config.sslCaPath),
              rejectUnauthorized: true,
          },
          // Keep the existing API contract and generated Kysely types stable.
          // BIGINT is intentionally not overridden, so pg returns it as a string.
          types: (() => {
              const overrides = new TypeOverrides();
              overrides.setTypeParser(postgresTypes.builtins.DATE, (value) => value);
              overrides.setTypeParser(postgresTypes.builtins.TIMESTAMP, (value) => value);
              overrides.setTypeParser(postgresTypes.builtins.TIMESTAMPTZ, (value) => value);
              return overrides;
          })(),
      })
    : undefined;

export const databaseDialect = config.dialect;

export const mysqlDb: Kysely<MysqlDB> | undefined = mysqlPool
    ? new Kysely<MysqlDB>({ dialect: new MysqlDialect({ pool: mysqlPool }), plugins: plugins() })
    : undefined;

export const postgresDb: Kysely<PostgresDB> | undefined = postgresPool
    ? new Kysely<PostgresDB>({ dialect: new PostgresDialect({ pool: postgresPool }), plugins: plugins() })
    : undefined;

function activeDb(): Kysely<MysqlDB> | Kysely<PostgresDB> {
    if (mysqlDb) return mysqlDb;
    if (postgresDb) return postgresDb;
    throw new Error('No active database connection was configured.');
}

export const db = activeDb();

let closePromise: Promise<void> | undefined;

export async function closeDb() {
    closePromise ??= db.destroy();
    await closePromise;
}
