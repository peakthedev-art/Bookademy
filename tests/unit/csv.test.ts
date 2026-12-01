import { describe, expect, it } from "vitest";
import { escapeCsvCell, toCsv } from "@/domain/csv";

describe("CSV – escapeCsvCell", () => {
  it("CSV: a simple value is kept as is", () => {
    expect(escapeCsvCell("Salle A101")).toBe("Salle A101");
  });

  it("CSV: a value containing the separator is wrapped in quotes", () => {
    expect(escapeCsvCell("Durand; Paul")).toBe('"Durand; Paul"');
  });

  it("CSV: quotes are doubled and the value is wrapped in quotes", () => {
    expect(escapeCsvCell('Salle "B"')).toBe('"Salle ""B"""');
  });

  it("CSV: a line break is kept inside quotes", () => {
    expect(escapeCsvCell("ligne 1\nligne 2")).toBe('"ligne 1\nligne 2"');
  });

  it("Security: a value starting with = + - @ is neutralised so a spreadsheet does not run it as a formula", () => {
    expect(escapeCsvCell("=HYPERLINK(\"http://x\")")).toBe("\"'=HYPERLINK(\"\"http://x\"\")\"");
    expect(escapeCsvCell("+33")).toBe("'+33");
    expect(escapeCsvCell("-1")).toBe("'-1");
    expect(escapeCsvCell("@SUM(A1)")).toBe("'@SUM(A1)");
  });
});

describe("CSV – toCsv", () => {
  it("CSV: cells are separated by ';' and lines by CRLF", () => {
    expect(
      toCsv([
        ["Date", "Ressource"],
        ["01/12/2026 10:00", "Salle A101"],
      ]),
    ).toBe("Date;Ressource\r\n01/12/2026 10:00;Salle A101\r\n");
  });
});
