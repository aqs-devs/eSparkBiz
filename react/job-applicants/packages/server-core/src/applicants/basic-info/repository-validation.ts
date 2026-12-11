import { basicInfoFields, type ApplicantColumn } from '@job-applicants/shared';

const applicantColumns = new Set<string>(basicInfoFields.map((field) => field.key));

export function isApplicantColumn(value: string): value is ApplicantColumn {
    return applicantColumns.has(value);
}
