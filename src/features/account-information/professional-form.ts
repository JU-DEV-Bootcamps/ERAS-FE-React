// The rules of the professional info form, the same as v2's professional-info-edit-form (design D4).
import { z } from 'zod';

import type {
  ProfessionalCourse,
  ProfessionalProfile,
  UpdateMyProfessionalProfileBody,
} from './types';

/** The form's values: subjects and courses are edited as text, as in v2. */
export interface ProfessionalFormValues {
  position: string;
  faculty: string;
  officeHours: string;
  /** Comma separated. */
  subjectsTaught: string;
  /** One per line, "CODE - Course Name". */
  courses: string;
}

/** The validation text, already translated, so the schema holds no user-facing text. */
export interface ProfessionalFormMessages {
  facultyRequired: string;
}

/** Faculty is required, as in v2 and the backend (AC-12). */
export function createProfessionalFormSchema(
  messages: ProfessionalFormMessages
) {
  return z.object({
    position: z.string(),
    faculty: z.string().trim().min(1, messages.facultyRequired),
    officeHours: z.string(),
    subjectsTaught: z.string(),
    courses: z.string(),
  }) satisfies z.ZodType<ProfessionalFormValues>;
}

/** The form's starting values: the saved ones, with an empty text for a missing value (AC-10). */
export function professionalFormValues(
  profile: ProfessionalProfile
): ProfessionalFormValues {
  return {
    position: profile.position ?? '',
    faculty: profile.faculty ?? '',
    officeHours: profile.officeHours ?? '',
    subjectsTaught: profile.subjectsTaught.join(', '),
    courses: profile.courses
      .map(course => `${course.code} - ${course.name}`)
      .join('\n'),
  };
}

/** The lines of a multi-line text, trimmed, without the blank ones. */
function lines(value: string, separator: string): string[] {
  return value
    .split(separator)
    .map(line => line.trim())
    .filter(line => line.length > 0);
}

/** A course line: the code before the first " - ", the name after it, as v2's parseCourses. */
function parseCourse(line: string): ProfessionalCourse {
  const [code = '', ...rest] = line.split(' - ');
  return { code: code.trim(), name: rest.join(' - ').trim() };
}

/** What the form saves: subjects split on commas and courses on lines, as v2 does (AC-11). */
export function toProfessionalBody(
  values: ProfessionalFormValues
): UpdateMyProfessionalProfileBody {
  return {
    position: values.position.trim(),
    faculty: values.faculty.trim(),
    officeHours: values.officeHours.trim(),
    subjectsTaught: lines(values.subjectsTaught, ','),
    courses: lines(values.courses, '\n').map(parseCourse),
  };
}
