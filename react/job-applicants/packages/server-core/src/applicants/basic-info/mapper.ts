// As your project grows, mapper.ts will likely also contain:

// toApplicantInsert()
// toApplicantUpdate()
// toBasicInfoDto()
// toApplicantSummaryDto()

// which keeps all Applicant-specific transformations together.

// NOTE:
// | Purpose                   | Kysely type             |
// | ------------------------- | ----------------------- |
// | Database table definition | `Applicant`             |
// | `INSERT` payload          | `Insertable<Applicant>` |
// | `UPDATE` payload          | `Updateable<Applicant>` |
// | `SELECT` result           | `Selectable<Applicant>` |

// import type { DBOverride } from '../../db/db-overrides.js';
import type {
    BasicInfo,
    CreateBasicInfo,
    UpdateBasicInfo,
} from '@job-applicants/schemas';

// console.log(
//     formBasicInfoFields.map(f => ({
//         key: f.key,
//         visibility: f.visibility,
//     })),
// );

// type ApplicantInsert = Insertable<Applicant>;
// type ApplicantRow = Selectable<Applicant>;
type ApplicantRow = BasicInfo;

export type ApplicantInsertValues = Pick<
    CreateBasicInfo,
    | 'firstName'
    | 'lastName'
    | 'designation'
    | 'email'
    | 'phone'
    | 'country'
    | 'city'
    | 'state'
    | 'gender'
    | 'zipCode'
    | 'relationshipStatus'
    | 'dob'
>;

// export function toApplicantDbFields(body: CreateBasicInfo | UpdateBasicInfo) {
//     const row = {} as ApplicantInsert;

//     for (const field of formBasicInfoFields) {
//         (row as Record<string, unknown>)[field.dbColumn] = body[field.key];
//     }

//     return row;
// }

export function toBasicInfoDto(applicant: ApplicantRow): BasicInfo {
    // console.log(
    //     applicant.createdAt,
    //     typeof applicant.createdAt,
    //     applicant.createdAt instanceof Date,
    // );

    return {
        ...applicant,
        // createdAt: new Date(applicant.createdAt).toISOString(),
        // createdAt: applicant.createdAt.toISOString(),
        // createdAt: applicant.createdAt, //might not even need this now, as `...applicants` covers it
    };
}

// type ApplicantUpdate = Updateable<Applicant>;
export type ApplicantUpdateValues = Partial<UpdateBasicInfo>;

export function toApplicantInsert(body: CreateBasicInfo): ApplicantInsertValues {
    return {
        firstName: body.firstName,
        lastName: body.lastName,
        designation: body.designation,
        email: body.email,
        phone: body.phone,
        country: body.country,
        city: body.city,
        state: body.state,
        gender: body.gender,
        zipCode: body.zipCode,
        relationshipStatus: body.relationshipStatus,
        dob: body.dob,
    };
}

export function toApplicantUpdate(body: UpdateBasicInfo): ApplicantUpdateValues {
    const row: ApplicantUpdateValues = {};

    if (body.firstName !== undefined) row.firstName = body.firstName;
    if (body.lastName !== undefined) row.lastName = body.lastName;
    if (body.designation !== undefined) row.designation = body.designation;
    if (body.email !== undefined) row.email = body.email;
    if (body.phone !== undefined) row.phone = body.phone;
    if (body.country !== undefined) row.country = body.country;
    if (body.state !== undefined) row.state = body.state;
    if (body.city !== undefined) row.city = body.city;
    if (body.gender !== undefined) row.gender = body.gender;
    if (body.zipCode !== undefined) row.zipCode = body.zipCode;
    if (body.relationshipStatus !== undefined) row.relationshipStatus = body.relationshipStatus;
    if (body.dob !== undefined) row.dob = body.dob;

    return row;
}
