// The runtime check of the profile the page reads (design D4). Object schemas drop every key they do not declare,
// so the id, sub and audit data of the backend's answer never reach the page.
import { z } from 'zod';

import type { MyProfile } from './types';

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
