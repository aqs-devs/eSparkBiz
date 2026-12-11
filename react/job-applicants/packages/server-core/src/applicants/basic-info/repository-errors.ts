import { ErrorCode } from '@job-applicants/schemas';
import AppError from '@job-applicants/server-core/errors/AppError';

function hasCode(value: object): value is { code: string } {
    return 'code' in value && typeof value.code === 'string';
}

export function rethrowDatabaseError(error: unknown): never {
    if (
        typeof error === 'object' &&
        error !== null &&
        hasCode(error) &&
        (error.code === '23505' || error.code === 'ER_DUP_ENTRY')
    ) {
        throw new AppError({
            code: ErrorCode.CONFLICT,
            message: 'An applicant with the same unique value already exists.',
            cause: error,
        });
    }

    throw error;
}
