import { describe, expect, it } from "vitest";
import { getInitialStatus } from "@/domain/reservationStatus";

describe("R2 – getInitialStatus", () => {
  it("R2: a resource that requires validation gives a pending reservation", () => {
    expect(getInitialStatus(true)).toBe("pending");
  });

  it("R2: a resource that does not require validation gives an approved reservation", () => {
    expect(getInitialStatus(false)).toBe("approved");
  });
});
