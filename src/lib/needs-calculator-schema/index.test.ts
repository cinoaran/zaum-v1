import { describe, expect, it } from "vitest";
import {
  needsCalculatorActivitySchema,
  needsCalculatorContactSchema,
  needsCalculatorEmployeeSchema,
} from "./index";

describe("Bedarfskalkulator-Schemas", () => {
  it("akzeptiert Beschäftigtenzahlen innerhalb des erlaubten Bereichs", () => {
    const result = needsCalculatorEmployeeSchema.safeParse({
      branchId: "buero",
      counts: { full: 1000, part: 0, mini: 1 },
      model: "regel",
    });

    expect(result.success).toBe(true);
  });

  it("weist ungültige Branche und zu hohe Beschäftigtenzahlen aus", () => {
    const result = needsCalculatorEmployeeSchema.safeParse({
      branchId: "unbekannt",
      counts: { full: 1001, part: 0, mini: 1 },
      model: "regel",
    });

    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues.map((issue) => issue.path.join("."))).toEqual(
        expect.arrayContaining(["branchId", "counts.full"]),
      );
    }
  });

  it("verlangt mindestens eine beschäftigte Person", () => {
    const result = needsCalculatorEmployeeSchema.safeParse({
      branchId: "buero",
      counts: { full: 0, part: 0, mini: 0 },
      model: "regel",
    });

    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues).toContainEqual(
        expect.objectContaining({
          path: ["counts"],
          message: "Bitte geben Sie mindestens eine beschäftigte Person an.",
        }),
      );
    }
  });

  it("verlangt mindestens eine Tätigkeit oder Gefährdung", () => {
    const result = needsCalculatorActivitySchema.safeParse({
      selected: [],
      ownRoom: null,
    });

    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues).toContainEqual(
        expect.objectContaining({
          path: ["selected"],
          message: "Bitte wählen Sie mindestens eine Tätigkeit oder Gefährdung aus.",
        }),
      );
    }
  });

  it("weist fehlende Pflichtangaben und ungültige E-Mail-Adressen aus", () => {
    const result = needsCalculatorContactSchema.safeParse({
      company: "",
      address: "",
      person: "",
      email: "keine-email",
      phone: "",
      bg: "",
      wz: "",
      start: "",
    });

    expect(result.success).toBe(false);
    if (!result.success) {
      const errors = Object.fromEntries(
        result.error.issues.map((issue) => [
          issue.path.join("."),
          issue.message,
        ]),
      );
      expect(errors.company).toBe("Bitte geben Sie einen Unternehmensnamen ein.");
      expect(errors.email).toBe("Bitte geben Sie eine gültige E-Mail-Adresse ein.");
      expect(errors.phone).toBe("Bitte geben Sie eine Telefonnummer ein.");
    }
  });
});
