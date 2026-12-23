// The backend shape the User Manuals page uses (ADR-0014), with only the fields it reads. Mirrors, read only:
// ERAS-BE UserManualDto (GET manuals).

export interface UserManual {
  id: string;
  title: string;
  /** The language as the backend declares it, a code such as "es" (spec 706, assumption A3). */
  language: string;
  version: string;
  /** The file name declared for the manual: the download is saved under it (AC-7, AC-8). */
  fileName: string;
  /** "PDF" or "ODT", already in capitals. */
  fileFormat: string;
}
