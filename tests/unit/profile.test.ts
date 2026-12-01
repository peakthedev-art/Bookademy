import { describe, expect, it } from "vitest";
import { checkProfileInput, isEmailChange } from "@/domain/profile";
import { expectAccepted, expectRefused } from "./helpers";

const valid = { name: "Léa", surname: "Martin", email: "lea.martin@example.fr" };

describe("Profile – checkProfileInput", () => {
  it("Profile: a first name, a last name and a valid e-mail are accepted", () => {
    expectAccepted(checkProfileInput(valid));
  });

  it("Profile: an empty first name (or only spaces) is refused", () => {
    expectRefused(checkProfileInput({ ...valid, name: "  " }), "INVALID_PERSON_NAME");
  });

  it("Profile: an empty last name is refused", () => {
    expectRefused(checkProfileInput({ ...valid, surname: "" }), "INVALID_PERSON_NAME");
  });

  it("Profile: a last name of 100 characters is accepted, 101 is refused", () => {
    expectAccepted(checkProfileInput({ ...valid, surname: "a".repeat(100) }));
    expectRefused(checkProfileInput({ ...valid, surname: "a".repeat(101) }), "INVALID_PERSON_NAME");
  });

  it("Profile: e-mails without @, without a dot after @, or with spaces are refused", () => {
    for (const email of ["lea.example.fr", "lea@example", "lea martin@example.fr", ""]) {
      expectRefused(checkProfileInput({ ...valid, email }), "INVALID_EMAIL");
    }
  });

  it("Profile: an e-mail longer than 255 characters is refused", () => {
    expectRefused(checkProfileInput({ ...valid, email: `${"a".repeat(250)}@example.fr` }), "INVALID_EMAIL");
  });
});

describe("Profile – isEmailChange", () => {
  it("Profile: the same e-mail with other capitals or spaces is not a change", () => {
    expect(isEmailChange("lea.martin@example.fr", "  Lea.Martin@Example.fr ")).toBe(false);
  });

  it("Profile: another e-mail is a change", () => {
    expect(isEmailChange("lea.martin@example.fr", "lea@example.fr")).toBe(true);
  });
});
