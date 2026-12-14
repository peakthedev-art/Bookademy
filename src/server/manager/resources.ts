import { checkResourceEdit, checkResourceInput, getRemovalMode } from "@/domain/resources";
import type { RemovalMode, ResourceInput } from "@/domain/resources";
import { serviceFailure } from "@/server/reservations/errors";
import type { ServiceFailure } from "@/server/reservations/errors";
import { compareResources } from "@/server/reservations/queries";
import type { ResourceRecord, StoreData } from "@/server/store/records";
import { readStore, sameText, takeNextId, writeStore } from "@/server/store/store";
import { isManager } from "./requireManager";

export type Resource = ResourceInput & {
  id: number;
  isActive: boolean;
};

export type ResourceWriteResult = { ok: true; resourceId: number } | ServiceFailure;
export type RemoveResourceResult = { ok: true; mode: RemovalMode } | ServiceFailure;

function toResource(record: ResourceRecord): Resource {
  return {
    id: record.id,
    name: record.name,
    type: record.type,
    isLab: record.isLab,
    requiresValidation: record.requiresValidation,
    isActive: record.isActive,
  };
}

function isNameTaken(data: StoreData, name: string, exceptId: number | null): boolean {
  return data.resources.some((resource) => resource.id !== exceptId && sameText(resource.name, name));
}

function countReservations(data: StoreData, resourceId: number, activeOnlyAt?: Date): number {
  return data.reservations.filter(
    (reservation) =>
      reservation.resourceId === resourceId &&
      (!activeOnlyAt ||
        ((reservation.status === "pending" || reservation.status === "approved") && reservation.endAt > activeOnlyAt)),
  ).length;
}

export async function listAllResources(): Promise<Resource[]> {
  return readStore((data) =>
    [...data.resources]
      .sort((a, b) => Number(b.isActive) - Number(a.isActive) || compareResources(a, b))
      .map(toResource),
  );
}

export async function findResource(resourceId: number): Promise<Resource | null> {
  return readStore((data) => {
    const record = data.resources.find((resource) => resource.id === resourceId);
    return record ? toResource(record) : null;
  });
}

export async function createResource(input: ResourceInput, managerId: number): Promise<ResourceWriteResult> {
  const rule = checkResourceInput(input);
  if (!rule.ok) {
    return serviceFailure(rule.code);
  }
  return writeStore((data) => {
    if (!isManager(data, managerId)) {
      return serviceFailure("NOT_MANAGER");
    }
    const name = input.name.trim();
    if (isNameTaken(data, name, null)) {
      return serviceFailure("RESOURCE_NAME_TAKEN");
    }
    const resourceId = takeNextId(data, "resources");
    data.resources.push({
      id: resourceId,
      name,
      type: input.type,
      isLab: input.isLab,
      requiresValidation: input.requiresValidation,
      isActive: true,
      createdAt: new Date(),
    });
    return { ok: true, resourceId };
  });
}

export async function updateResource(
  resourceId: number,
  input: ResourceInput,
  managerId: number,
  now: Date,
): Promise<ResourceWriteResult> {
  const rule = checkResourceInput(input);
  if (!rule.ok) {
    return serviceFailure(rule.code);
  }
  return writeStore((data) => {
    if (!isManager(data, managerId)) {
      return serviceFailure("NOT_MANAGER");
    }
    const current = data.resources.find((resource) => resource.id === resourceId);
    if (!current) {
      return serviceFailure("RESOURCE_NOT_FOUND");
    }
    const hasActiveReservations = countReservations(data, resourceId, now) > 0;
    const editRule = checkResourceEdit(toResource(current), input, hasActiveReservations);
    if (!editRule.ok) {
      return serviceFailure(editRule.code);
    }
    const name = input.name.trim();
    if (isNameTaken(data, name, resourceId)) {
      return serviceFailure("RESOURCE_NAME_TAKEN");
    }
    current.name = name;
    current.type = input.type;
    current.isLab = input.isLab;
    current.requiresValidation = input.requiresValidation;
    return { ok: true, resourceId };
  });
}

export async function removeResource(resourceId: number, managerId: number): Promise<RemoveResourceResult> {
  return writeStore((data) => {
    if (!isManager(data, managerId)) {
      return serviceFailure("NOT_MANAGER");
    }
    const resource = data.resources.find((item) => item.id === resourceId);
    if (!resource) {
      return serviceFailure("RESOURCE_NOT_FOUND");
    }
    const mode = getRemovalMode(countReservations(data, resourceId));
    if (mode === "delete") {
      data.resources = data.resources.filter((item) => item.id !== resourceId);
    } else {
      resource.isActive = false;
    }
    return { ok: true, mode };
  });
}
