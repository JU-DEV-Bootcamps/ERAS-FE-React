// The rules of the profile edit form, the same as v2's profile-edit-form (design D5).
import { z } from 'zod';

import type { MyProfile, UpdateMyProfileBody } from './types';

/** The longest value v2 accepts in each editable field. */
export const PROFILE_FIELD_MAX = {
  employeeId: 50,
  department: 100,
  phone: 20,
  position: 100,
  about: 2000,
} as const;

export type ProfileFormValues = UpdateMyProfileBody;

/**
 * The validation texts, already translated, so the schema holds no user-facing text. As in v2, each message names
 * its field.
 */
export interface ProfileFormMessages {
  labels: Record<keyof ProfileFormValues, string>;
  required: (field: string) => string;
  maxLength: (field: string, max: number) => string;
}

/**
 * The form's rules. Without `showPosition` (a Professional, whose position is edited in the professional info
 * section) the schema has no position, so none is sent (design D5, AC-21).
 */
export function createProfileFormSchema(
  messages: ProfileFormMessages,
  showPosition = true
) {
  const text = (name: keyof ProfileFormValues) => {
    const max = PROFILE_FIELD_MAX[name];
    return z
      .string()
      .trim()
      .max(max, messages.maxLength(messages.labels[name], max));
  };
  const required = (name: keyof ProfileFormValues) =>
    text(name).min(1, messages.required(messages.labels[name]));
  const fields = {
    employeeId: required('employeeId'),
    department: required('department'),
    phone: required('phone'),
    about: text('about'),
  };
  return (
    showPosition
      ? z.object({ ...fields, position: text('position') })
      : z.object(fields)
  ) satisfies z.ZodType<ProfileFormValues>;
}

/** The form's starting values: the saved ones, with an empty text for a missing value. */
export function profileFormValues(
  profile: MyProfile,
  showPosition = true
): ProfileFormValues {
  const values: ProfileFormValues = {
    employeeId: profile.employeeId ?? '',
    department: profile.department ?? '',
    phone: profile.phone ?? '',
    about: profile.about ?? '',
  };
  return showPosition
    ? { ...values, position: profile.position ?? '' }
    : values;
}
