import { checkCanReserve } from "@/domain/access";
import { checkCanCancel } from "@/domain/cancellation";
import { RULE_MESSAGES } from "@/domain/errors";
import { checkResourceAvailable, checkUserAvailable } from "@/domain/overlap";
import type { BookedSlot } from "@/domain/overlap";
import { formatParisForDisplay } from "@/domain/parisTime";
import { checkQuota } from "@/domain/quota";
import { planOccurrences, reservationsForQuota } from "@/domain/recurrence";
import type { Occurrence, RecurrenceInput } from "@/domain/recurrence";
import { checkDuration, checkStartInFuture } from "@/domain/timeRange";
import type { RuleResult } from "@/domain/types";
import { toRoleId } from "@/server/auth/roles";
import type { ReservationRecord } from "@/server/store/records";
import { takeNextId, writeStore } from "@/server/store/store";
import { toQuotaReservations } from "./createReservation";
import { serviceFailure } from "./errors";
import type { ServiceFailure } from "./errors";
import { recordReservationEvent } from "./history";

// A recurring reservation is a series of slots (one reservation each, linked by seriesId).
// It always waits for the manager's decision, and it counts as one reservation in the quota.

export type RequestSeriesInput = {
  userId: number;
  resourceId: number;
  recurrence: RecurrenceInput;
};

export type RequestSeriesResult =
  | { ok: true; seriesId: number; count: number; ambiguousDates: string[] }
  | ServiceFailure;

export type CancelSeriesResult = { ok: true; cancelled: number; tooLate: number } | ServiceFailure;

function isBlocking(reservation: ReservationRecord): boolean {
  return reservation.status === "pending" || reservation.status === "approved";
}

function toBookedSlots(reservations: ReservationRecord[]): BookedSlot[] {
  return reservations.map((item) => ({ status: item.status, start: item.startAt, end: item.endAt }));
}

function failOn(result: RuleResult, occurrence?: Occurrence): ServiceFailure | null {
  if (result.ok) {
    return null;
  }
  const failure = serviceFailure(result.code);
  return occurrence
    ? { ...failure, message: `${failure.message} (créneau du ${formatParisForDisplay(occurrence.start)})` }
    : failure;
}

function checkOccurrences(occurrences: Occurrence[], now: Date): ServiceFailure | null {
  for (const occurrence of occurrences) {
    const durationFailure = failOn(checkDuration(occurrence), occurrence);
    if (durationFailure) {
      return durationFailure;
    }
  }
  const first = occurrences[0];
  return first ? failOn(checkStartInFuture(first.start, now), first) : null;
}

export async function requestSeries(input: RequestSeriesInput, now: Date): Promise<RequestSeriesResult> {
  const plan = planOccurrences(input.recurrence);
  if (!plan.ok) {
    const suffix = plan.date ? ` (créneau du ${plan.date.split("-").reverse().join("/")})` : "";
    return { ok: false, code: plan.code, message: `${RULE_MESSAGES[plan.code]}${suffix}` };
  }
  const occurrences = plan.occurrences;
  const inputFailure = checkOccurrences(occurrences, now);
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
    const resourceReservations = data.reservations.filter(
      (item) => item.resourceId === resource.id && isBlocking(item) && item.endAt > now,
    );

    const ruleFailure =
      failOn(checkCanReserve(roleId, { isLab: resource.isLab, isActive: resource.isActive })) ??
      failOn(checkQuota(roleId, reservationsForQuota(toQuotaReservations(userReservations), now), now));
    if (ruleFailure) {
      return ruleFailure;
    }
    for (const occurrence of occurrences) {
      const slotFailure =
        failOn(checkUserAvailable(occurrence, toBookedSlots(userReservations)), occurrence) ??
        failOn(checkResourceAvailable(occurrence, toBookedSlots(resourceReservations)), occurrence);
      if (slotFailure) {
        return slotFailure;
      }
    }

    const seriesId = takeNextId(data, "reservationSeries");
    data.reservationSeries.push({
      id: seriesId,
      userId: user.id,
      resourceId: resource.id,
      frequency: input.recurrence.frequency,
      firstDate: input.recurrence.firstDate,
      untilDate: input.recurrence.untilDate,
      startTime: input.recurrence.startTime,
      endTime: input.recurrence.endTime,
      createdAt: new Date(),
    });
    for (const occurrence of occurrences) {
      const reservationId = takeNextId(data, "reservations");
      data.reservations.push({
        id: reservationId,
        userId: user.id,
        resourceId: resource.id,
        seriesId,
        startAt: occurrence.start,
        endAt: occurrence.end,
        status: "pending",
        createdAt: new Date(),
      });
      recordReservationEvent(data, {
        reservationId,
        actorId: user.id,
        action: "requested",
        oldStatus: null,
        newStatus: "pending",
      });
    }
    return {
      ok: true,
      seriesId,
      count: occurrences.length,
      ambiguousDates: occurrences.filter((item) => item.ambiguous).map((item) => item.date),
    };
  });
}

// Cancels every slot of the series that can still be cancelled (24 h rule applied to each slot).
export async function cancelSeries(seriesId: number, currentUserId: number, now: Date): Promise<CancelSeriesResult> {
  return writeStore((data) => {
    const series = data.reservationSeries.find((item) => item.id === seriesId);
    if (!series) {
      return serviceFailure("SERIES_NOT_FOUND");
    }
    if (series.userId !== currentUserId) {
      return serviceFailure("NOT_OWNER");
    }

    let cancelled = 0;
    let tooLate = 0;
    for (const reservation of data.reservations.filter((item) => item.seriesId === seriesId && isBlocking(item))) {
      const rule = checkCanCancel(
        { userId: reservation.userId, status: reservation.status, start: reservation.startAt },
        currentUserId,
        now,
      );
      if (!rule.ok) {
        tooLate += 1;
        continue;
      }
      const oldStatus = reservation.status;
      reservation.status = "cancelled";
      cancelled += 1;
      recordReservationEvent(data, {
        reservationId: reservation.id,
        actorId: currentUserId,
        action: "cancelled",
        oldStatus,
        newStatus: "cancelled",
      });
    }

    if (cancelled === 0) {
      return serviceFailure(tooLate > 0 ? "CANCELLATION_TOO_LATE" : "NOT_CANCELLABLE_STATUS");
    }
    return { ok: true, cancelled, tooLate };
  });
}
