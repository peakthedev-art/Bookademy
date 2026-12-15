export const ROLE = {
  STUDENT: 1,
  TEACHER: 2,
  MANAGER: 3,
} as const;

export type RoleId = (typeof ROLE)[keyof typeof ROLE];

export type ReservationStatus = "pending" | "approved" | "rejected" | "cancelled";

export type TimeSlot = {
  start: Date;
  end: Date;
};

export type RuleErrorCode =
  | "RESOURCE_SLOT_TAKEN"
  | "USER_SLOT_TAKEN"
  | "QUOTA_REACHED"
  | "NOT_OWNER"
  | "NOT_CANCELLABLE_STATUS"
  | "CANCELLATION_TOO_LATE"
  | "ROLE_CANNOT_RESERVE"
  | "RESOURCE_INACTIVE"
  | "LAB_TEACHERS_ONLY"
  | "NOT_PENDING"
  | "START_PASSED"
  | "NOT_WHOLE_MINUTES"
  | "INVALID_DURATION"
  | "DURATION_TOO_SHORT"
  | "DURATION_TOO_LONG"
  | "START_NOT_IN_FUTURE"
  | "INVALID_DATE_FORMAT"
  | "INVALID_TIME_FORMAT"
  | "NONEXISTENT_LOCAL_TIME"
  | "INVALID_RESOURCE_NAME"
  | "LAB_MUST_BE_ROOM"
  | "RESOURCE_HAS_ACTIVE_RESERVATIONS"
  | "RESET_TOKEN_INVALID"
  | "RESET_TOKEN_EXPIRED"
  | "RESET_TOKEN_ALREADY_USED"
  | "PASSWORD_TOO_SHORT"
  | "PASSWORD_TOO_LONG"
  | "PASSWORD_CONFIRMATION_MISMATCH"
  | "PASSWORD_UNCHANGED"
  | "INVALID_PERSON_NAME"
  | "INVALID_EMAIL"
  | "EMAIL_TAKEN"
  | "CURRENT_PASSWORD_INCORRECT"
  | "INVALID_FREQUENCY"
  | "RECURRENCE_END_BEFORE_START"
  | "RECURRENCE_TOO_MANY"
  | "RECURRENCE_TOO_FEW";

export type RuleResult = { ok: true } | { ok: false; code: RuleErrorCode; message: string };
