import { describe, expect, it } from "vitest";
import { checkResourceEdit, checkResourceInput, getRemovalMode } from "@/domain/resources";
import type { ResourceInput } from "@/domain/resources";
import { expectAccepted, expectRefused } from "./helpers";

const room: ResourceInput = { name: "Salle A101", type: "room", isLab: false, requiresValidation: false };

describe("Resources – checkResourceInput", () => {
  it("Resources: a room with a name is valid", () => {
    expectAccepted(checkResourceInput(room));
  });

  it("Resources: an empty name (or only spaces) is refused", () => {
    expectRefused(checkResourceInput({ ...room, name: "   " }), "INVALID_RESOURCE_NAME");
  });

  it("Resources: a name of 100 characters is accepted, 101 is refused", () => {
    expectAccepted(checkResourceInput({ ...room, name: "a".repeat(100) }));
    expectRefused(checkResourceInput({ ...room, name: "a".repeat(101) }), "INVALID_RESOURCE_NAME");
  });

  it("R6: a lab must be a room, not equipment", () => {
    expectRefused(checkResourceInput({ ...room, type: "equipment", isLab: true }), "LAB_MUST_BE_ROOM");
  });
});

describe("Resources – checkResourceEdit (decision D16)", () => {
  it("D16: without active reservations, everything can be changed", () => {
    expectAccepted(checkResourceEdit(room, { ...room, isLab: true, requiresValidation: true }, false));
  });

  it("D16: with active reservations, the name can still be changed", () => {
    expectAccepted(checkResourceEdit(room, { ...room, name: "Salle A102" }, true));
  });

  it("D16: with active reservations, turning a room into a lab is refused", () => {
    expectRefused(checkResourceEdit(room, { ...room, isLab: true }, true), "RESOURCE_HAS_ACTIVE_RESERVATIONS");
  });

  it("D16: with active reservations, changing 'requires validation' is refused", () => {
    expectRefused(
      checkResourceEdit(room, { ...room, requiresValidation: true }, true),
      "RESOURCE_HAS_ACTIVE_RESERVATIONS",
    );
  });

  it("D16: with active reservations, changing the type is refused", () => {
    expectRefused(checkResourceEdit(room, { ...room, type: "equipment" }, true), "RESOURCE_HAS_ACTIVE_RESERVATIONS");
  });
});

describe("R6 – getRemovalMode", () => {
  it("R6: a resource that was never reserved is deleted", () => {
    expect(getRemovalMode(0)).toBe("delete");
  });

  it("R6: a resource with at least one reservation (any status) is deactivated, never deleted", () => {
    expect(getRemovalMode(1)).toBe("deactivate");
  });
});
