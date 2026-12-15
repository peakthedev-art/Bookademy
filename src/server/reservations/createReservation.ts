import { checkCanReserve } from "@/domain/access";
import { checkResourceAvailable, checkUserAvailable } from "@/domain/overlap";
import type { BookedSlot } from "@/domain/overlap";
import { checkQuota } from "@/domain/quota";
import type { QuotaReservation } from "@/domain/quota";
import { reservationsForQuota } from "@/domain/recurrence";
import { getInitialStatus } from "@/domain/reservationStatus";
import { checkDuration, checkStartInFuture } from "@/domain/timeRange";
import type { ReservationStatus, RuleResult, TimeSlot } from "@/domain/types";
import { toRoleId } from "@/server/auth/roles";
import type { ReservationRecord } from "@/server/store/records";
import { takeNextId, writeStore } from "@/server/store/store";
import { serviceFailure } from "./errors";
import type { ServiceFailure } from "./errors";
import { recordReservationEvent } from "./history";

type QuotaEntry = QuotaReservation & { seriesId: number | undefined };

export type CreateReservationInput = {
  userId: number;
  resourceId: number;
  slot: TimeSlot;
};

export type CreateReservationResult = { ok: true; reservationId: number; status: ReservationStatus } | ServiceFailure;

function firstFailure(results: RuleResult[]): ServiceFailure | null {
  for (const result of results) {
    if (!result.ok) {
      return serviceFailure(result.code);
    }
  }
  return null;
}

function isBlocking(reservation: ReservationRecord): boolean {
  return reservation.status === "pending" || reservation.status === "approved";
}

export function toQuotaReservations(reservations: ReservationRecord[]): QuotaEntry[] {
  return reservations.map((reservation) => ({
    status: reservation.status,
    end: reservation.endAt,
    seriesId: reservation.seriesId,
  }));
}

function toBookedSlots(reservations: ReservationRecord[]): BookedSlot[] {
  return reservations.map((reservation) => ({
    status: reservation.status,
    start: reservation.startAt,
    end: reservation.endAt,
  }));
}

export async function createReservation(input: CreateReservationInput, now: Date): Promise<CreateReservationResult> {
  const inputFailure = firstFailure([checkDuration(input.slot), checkStartInFuture(input.slot.start, now)]);
  if (inputFailure) {
    return inputFailure;
  }

  return writeStore((data) => {
    const user = data.users.find((item) => item.id === input.userId);
    if (!user) {
      return serviceFailure("USER_NOT_FOUND");
    }
    const resource = data.resources.find((item) => item.id === input.resourceId);
    if (!resource) {
      return serviceFailure("RESOURCE_NOT_FOUND");
    }

    const roleId = toRoleId(user.role);
    const userReservations = data.reservations.filter(
      (item) => item.userId === user.id && isBlocking(item) && item.endAt > now,
    );
    const resourceOverlaps = data.reservations.filter(
      (item) =>
        item.resourceId === resource.id &&
        isBlocking(item) &&
        item.startAt < input.slot.end &&
        item.endAt > input.slot.start,
    );

    const ruleFailure = firstFailure([
      checkCanReserve(roleId, { isLab: resource.isLab, isActive: resource.isActive }),
      checkQuota(roleId, reservationsForQuota(toQuotaReservations(userReservations), now), now),
      checkUserAvailable(input.slot, toBookedSlots(userReservations)),
      checkResourceAvailable(input.slot, toBookedSlots(resourceOverlaps)),
    ]);
    if (ruleFailure) {
      return ruleFailure;
    }

    const status = getInitialStatus(resource.requiresValidation);
    const reservationId = takeNextId(data, "reservations");
    data.reservations.push({
      id: reservationId,
      userId: user.id,
      resourceId: resource.id,
      startAt: input.slot.start,
      endAt: input.slot.end,
      status,
      createdAt: new Date(),
    });
    recordReservationEvent(data, {
      reservationId,
      actorId: user.id,
      action: "requested",
      oldStatus: null,
      newStatus: status,
    });
    return { ok: true, reservationId, status };
  });
}
