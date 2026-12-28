// Runtime check of the list of manuals the page reads. It must match UserManual in types.ts, and it drops every
// key it does not declare.
import { z } from 'zod';

import type { UserManual } from './types';

export const userManualsSchema = z.array(
  z.object({
    id: z.string(),
    title: z.string(),
    language: z.string(),
    version: z.string(),
    fileName: z.string(),
    fileFormat: z.string(),
  })
) satisfies z.ZodType<UserManual[]>;
