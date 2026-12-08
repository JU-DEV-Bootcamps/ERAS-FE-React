// The backend shapes the Account & Information page uses (ADR-0014), with only the fields it reads. Mirrors, read
// only: ERAS-BE MyProfileDTO (GET users/me/profile) and UpdateUserProfileRequest (PUT users/me/profile).

/** The signed-in user's own profile. Optional fields may be null or missing in the backend's answer. */
export interface MyProfile {
  firstName: string;
  lastName: string;
  email: string;
  /** The role name the backend stores, shown as it comes (design D9). */
  role: string;
  employeeId?: string | null | undefined;
  department?: string | null | undefined;
  phone?: string | null | undefined;
  position?: string | null | undefined;
  about?: string | null | undefined;
  /** Assessments created by or assigned to the user that are still open; missing means 0 (AC-9). */
  activeAssessmentsCount?: number | undefined;
  /** Interventions created by the user that are still open; missing means 0 (AC-9). */
  activeInterventionsCount?: number | undefined;
}

/** The fields the user edits; name, email and role are never sent (AC-10). */
export interface UpdateMyProfileBody {
  employeeId: string;
  department: string;
  phone: string;
  position: string;
  about: string;
}
