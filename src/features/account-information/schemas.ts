// The runtime check of the profile the page reads (design D4). Object schemas drop every key they do not declare,
// so the id, sub and audit data of the backend's answer never reach the page.
import { z } from 'zod';

import type { MyProfile, ProfessionalProfile } from './types';

const optionalText = z.string().nullable().optional();

export const myProfileSchema = z.object({
  firstName: z.string(),
  lastName: z.string(),
  email: z.string(),
  role: z.string(),
  employeeId: optionalText,
  department: optionalText,
  phone: optionalText,
  position: optionalText,
  about: optionalText,
  activeAssessmentsCount: z.number().optional(),
  activeInterventionsCount: z.number().optional(),
}) satisfies z.ZodType<MyProfile>;

/** The professional profile a Professional reads (design D3); a missing list is read as empty (AC-8). */
export const professionalProfileSchema = z.object({
  position: optionalText,
  faculty: optionalText,
  officeHours: optionalText,
  subjectsTaught: z
    .array(z.string())
    .nullish()
    .transform(value => value ?? []),
  courses: z
    .array(z.object({ code: z.string(), name: z.string() }))
    .nullish()
    .transform(value => value ?? []),
}) satisfies z.ZodType<ProfessionalProfile>;
