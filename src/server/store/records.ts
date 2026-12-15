import type { ReservationStatus } from "@/domain/types";

export type ReservationAction = "requested" | "approved" | "rejected" | "cancelled";

export type RoleRecord = {
  id: number;
  name: string;
};

export type UserRecord = {
  id: number;
  name: string;
  surname: string;
  role: number;
  password: string;
  email: string;
};

export type ResourceRecord = {
  id: number;
  name: string;
  type: "room" | "equipment";
  isLab: boolean;
  requiresValidation: boolean;
  isActive: boolean;
  createdAt: Date;
};

export type ReservationRecord = {
  id: number;
  userId: number;
  resourceId: number;
  seriesId?: number;
  startAt: Date;
  endAt: Date;
  status: ReservationStatus;
  createdAt: Date;
};

export type ReservationSeriesRecord = {
  id: number;
  userId: number;
  resourceId: number;
  frequency: "daily" | "weekly" | "monthly";
  firstDate: string;
  untilDate: string;
  startTime: string;
  endTime: string;
  createdAt: Date;
};

export type ReservationEventRecord = {
  id: number;
  reservationId: number;
  actorId: number;
  action: ReservationAction;
  oldStatus: ReservationStatus | null;
  newStatus: ReservationStatus;
  createdAt: Date;
};

export type SessionRecord = {
  id: number;
  userId: number;
  tokenHash: string;
  expiresAt: Date;
  createdAt: Date;
};

export type PasswordResetTokenRecord = {
  id: number;
  userId: number;
  tokenHash: string;
  expiresAt: Date;
  usedAt: Date | null;
  createdAt: Date;
};

export type TableName =
  | "users"
  | "resources"
  | "reservations"
  | "reservationSeries"
  | "reservationEvents"
  | "sessions"
  | "passwordResetTokens";

export type StoreData = {
  nextIds: Record<TableName, number>;
  roles: RoleRecord[];
  users: UserRecord[];
  resources: ResourceRecord[];
  reservations: ReservationRecord[];
  reservationSeries: ReservationSeriesRecord[];
  reservationEvents: ReservationEventRecord[];
  sessions: SessionRecord[];
  passwordResetTokens: PasswordResetTokenRecord[];
};
