import type { BasicInfo, CreateBasicInfo, UpdateBasicInfo } from '@job-applicants/schemas';
import type { ApplicantColumn } from '@job-applicants/shared';
import type { FindAllParams, GetCountParams } from './types.js';

export type ApplicantRepositoryRow = BasicInfo & {
    deletedAt: string | null;
};

export type ApplicantDistinctColumn = Extract<ApplicantColumn, 'state' | 'city' | 'designation'>;

export interface ApplicantRepository {
    findAll(params: FindAllParams): Promise<ApplicantRepositoryRow[]>;
    findDistinct(column: ApplicantDistinctColumn): Promise<Array<Record<string, string | null>>>;
    getCount(params: GetCountParams): Promise<{ count: string | number | bigint }>;
    findById(id: number): Promise<ApplicantRepositoryRow | undefined>;
    findByIdOrThrow(id: number): Promise<ApplicantRepositoryRow>;
    insert(body: CreateBasicInfo): Promise<number>;
    insertMany(bodies: CreateBasicInfo[]): Promise<void>;
    update(id: number, body: UpdateBasicInfo): Promise<ApplicantRepositoryRow>;
    softDelete(id: number): Promise<void>;
    restore(id: number): Promise<void>;
}

export type ApplicantWriteRepository = Pick<ApplicantRepository, 'insert' | 'insertMany'>;
