import { describe, it } from "vitest";
import { checkCanReserve } from "@/domain/access";
import type { ReservableResource } from "@/domain/access";
import { ROLE } from "@/domain/types";
import { expectAccepted, expectRefused } from "./helpers";

const regularRoom: ReservableResource = { isLab: false, isActive: true };
const equipment: ReservableResource = { isLab: false, isActive: true };
const lab: ReservableResource = { isLab: true, isActive: true };
const deactivatedRoom: ReservableResource = { isLab: false, isActive: false };
const deactivatedLab: ReservableResource = { isLab: true, isActive: false };

describe("R6 – checkCanReserve: labs", () => {
  it("R6: a student cannot reserve a lab", () => {
    expectRefused(checkCanReserve(ROLE.STUDENT, lab), "LAB_TEACHERS_ONLY");
  });

  it("R6: a teacher can reserve a lab", () => {
    expectAccepted(checkCanReserve(ROLE.TEACHER, lab));
  });

  it("R6: a student can reserve a regular room", () => {
    expectAccepted(checkCanReserve(ROLE.STUDENT, regularRoom));
  });

  it("R6: the lab restriction does not apply to equipment", () => {
    expectAccepted(checkCanReserve(ROLE.STUDENT, equipment));
  });

  it("R6 / role change: a former teacher who is now a student cannot reserve a lab", () => {
    expectRefused(checkCanReserve(ROLE.STUDENT, lab), "LAB_TEACHERS_ONLY");
  });
});

describe("R6 – checkCanReserve: deactivated resources", () => {
  it("R6: a student cannot reserve a deactivated resource", () => {
    expectRefused(checkCanReserve(ROLE.STUDENT, deactivatedRoom), "RESOURCE_INACTIVE");
  });

  it("R6: a teacher cannot reserve a deactivated lab", () => {
    expectRefused(checkCanReserve(ROLE.TEACHER, deactivatedLab), "RESOURCE_INACTIVE");
  });
});

describe("Roles – checkCanReserve: managers", () => {
  it("Roles: a manager cannot make a reservation", () => {
    expectRefused(checkCanReserve(ROLE.MANAGER, regularRoom), "ROLE_CANNOT_RESERVE");
  });
});
