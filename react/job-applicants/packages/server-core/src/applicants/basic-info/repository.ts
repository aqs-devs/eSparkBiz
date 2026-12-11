import type { CreateBasicInfo, UpdateBasicInfo } from '@job-applicants/schemas';
import { databaseDialect, mysqlDb, postgresDb } from '../../db/kysely.connector.js';
import { createMysqlApplicantRepository } from './mysql-repository.js';
import { createPostgresApplicantRepository } from './postgres-repository.js';
import type { ApplicantDistinctColumn, ApplicantRepository } from './repository-contract.js';
import type { FindAllParams, GetCountParams } from './types.js';

const repository: ApplicantRepository = databaseDialect === 'mysql'
    ? mysqlDb ? createMysqlApplicantRepository(mysqlDb) : (() => { throw new Error('MySQL database is not available.'); })()
    : postgresDb ? createPostgresApplicantRepository(postgresDb) : (() => { throw new Error('PostgreSQL database is not available.'); })();

export function findAll(params: FindAllParams) { return repository.findAll(params); }
export function findDistinct(column: ApplicantDistinctColumn) { return repository.findDistinct(column); }
export function getCount(params: GetCountParams) { return repository.getCount(params); }
export function findById(id: number) { return repository.findById(id); }
export function findByIdOrThrow(id: number) { return repository.findByIdOrThrow(id); }
export function insert(body: CreateBasicInfo) { return repository.insert(body); }
export function insertMany(bodies: CreateBasicInfo[]) { return repository.insertMany(bodies); }
export function update(id: number, body: UpdateBasicInfo) { return repository.update(id, body); }
export function softDelete(id: number) { return repository.softDelete(id); }
export function restore(id: number) { return repository.restore(id); }
