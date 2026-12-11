import type { CreateBasicInfo } from '@job-applicants/schemas';
import { findAll, insert } from '@job-applicants/server-core/applicants/basic-info/repository';

export const e2eApplicant: CreateBasicInfo = {
    firstName: 'E2E',
    lastName: 'Test Applicant',
    designation: 'Software Engineer',
    email: 'e2e.applicant@example.test',
    phone: '+14155552671',
    country: 'US',
    state: 'CA',
    city: 'San Francisco',
    zipCode: '94105',
    gender: 'other',
    relationshipStatus: 'single',
    dob: '1990-01-01',
};

export async function seedE2e() {
    const existingApplicant = (await findAll({
        pageSize: 1,
        offset: 0,
        filters: { email: [e2eApplicant.email] },
    }))[0];

    if (existingApplicant) {
        console.log(`E2E applicant already exists (${existingApplicant.id}).`);
    } else {
        const id = await insert(e2eApplicant);
        console.log(`Seeded E2E applicant ${id}.`);
    }
}

if (process.argv[1]?.endsWith('seed-e2e.ts')) {
    await seedE2e();
}
