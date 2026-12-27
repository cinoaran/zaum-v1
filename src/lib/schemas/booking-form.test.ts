import { parseISO } from "date-fns";
import { describe, expect, it, vi } from "vitest";
import {
  bookingDetailsSchema,
  bookingSelectionSchema,
  createBookingScheduleSchema,
} from "./booking-form";

describe("Buchungsformular-Schemas", () => {
  it("akzeptiert eine gültige Auswahl für eine Einzelbuchung", () => {
    const result = bookingSelectionSchema.safeParse({
      mode: "einzel",
      examId: "fev",
      locationId: "praxis",
      participants: 1,
    });

    expect(result.success).toBe(true);
  });

  it("weist ungültige Sammelbuchungen und Durchführungsorte aus", () => {
    const result = bookingSelectionSchema.safeParse({
      mode: "sammel",
      examId: "fev",
      locationId: "unbekannt",
      participants: 1,
    });

    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues.map((issue) => issue.path.join("."))).toEqual(
        expect.arrayContaining(["locationId", "participants"]),
      );
    }
  });

  it("verlangt einen Werktag und eine Uhrzeit", () => {
    const result = createBookingScheduleSchema(
      parseISO("2026-12-28"),
    ).safeParse({
      dateValue: "2026-12-27",
      slot: "",
    });

    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues.map((issue) => issue.path.join("."))).toEqual(
        expect.arrayContaining(["dateValue", "slot"]),
      );
    }
  });

  it("weist nicht verfügbare Uhrzeiten aus", () => {
    const result = createBookingScheduleSchema(
      parseISO("2026-12-28"),
    ).safeParse({
      dateValue: "2026-12-30",
      slot: "08:30",
    });

    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues).toContainEqual(
        expect.objectContaining({
          path: ["slot"],
          message: "Diese Uhrzeit ist nicht verfügbar. Bitte wählen Sie eine andere.",
        }),
      );
    }
  });

  it("prüft Pflichtangaben und verlangt Firmendaten nur bei Sammelbuchungen", () => {
    const individual = bookingDetailsSchema.safeParse({
      firstName: "Beispiel",
      lastName: "Person",
      birth: "2000-01-01",
      email: "kontakt@example.test",
      phone: "0000000000",
      language: "Deutsch",
      company: "",
      contactPerson: "",
      mode: "einzel",
      payer: "selbst",
    });
    expect(individual.success).toBe(true);

    const group = bookingDetailsSchema.safeParse({
      firstName: "Beispiel",
      lastName: "Person",
      birth: "2000-01-01",
      email: "keine-email",
      phone: "",
      language: "Deutsch",
      company: "",
      contactPerson: "",
      mode: "sammel",
      payer: "arbeitgeber",
    });

    expect(group.success).toBe(false);
    if (!group.success) {
      expect(group.error.issues.map((issue) => issue.path.join("."))).toEqual(
        expect.arrayContaining(["email", "phone", "company", "contactPerson"]),
      );
    }
  });

  it("prüft das Mindestalter tagesgenau", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2026, 11, 27, 12));
    try {
      const details = {
        firstName: "Beispiel",
        lastName: "Person",
        birth: "2016-12-27",
        email: "kontakt@example.test",
        phone: "0000000000",
        language: "Deutsch",
        company: "",
        contactPerson: "",
        mode: "einzel",
        payer: "selbst",
      };

      expect(bookingDetailsSchema.safeParse(details).success).toBe(true);
      expect(
        bookingDetailsSchema.safeParse({ ...details, birth: "2016-12-26" }).success,
      ).toBe(true);

      const result = bookingDetailsSchema.safeParse({
        ...details,
        birth: "2016-12-28",
      });
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues).toContainEqual(
          expect.objectContaining({
            path: ["birth"],
            message: "Das Geburtsdatum muss mindestens 10 Jahre zurückliegen.",
          }),
        );
      }
    } finally {
      vi.useRealTimers();
    }
  });
});
