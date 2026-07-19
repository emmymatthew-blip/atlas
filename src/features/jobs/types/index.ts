export type EmploymentTypeValue =
  | "FULL_TIME"
  | "PART_TIME"
  | "CONTRACT"
  | "INTERNSHIP"
  | "TEMPORARY";

export type ExperienceLevelValue =
  | "ENTRY"
  | "MID"
  | "SENIOR"
  | "EXECUTIVE"
  | "ANY";

/** Future AI job matching — shape only (not implemented). */
export type JobMatchCandidate = {
  discoveryId: string;
  score: number;
  reasons: string[];
};
