import { format, getDay, parseISO, startOfDay, subYears } from "date-fns";
import { z } from "zod";
import {
  examinations,
  languages,
  locations,
  slotTimes,
  weekdays,
} from "../booking-data";

export const bookingModeSchema = z.enum(["einzel", "sammel"]);
export const bookingPayerSchema = z.enum(["selbst", "arbeitgeber"]);

export type BookingMode = z.infer<typeof bookingModeSchema>;
export type BookingPayer = z.infer<typeof bookingPayerSchema>;

const examinationIdSchema = z
  .string()
  .refine(
    (id) => examinations.some((examination) => examination.id === id),
    "Bitte wählen Sie eine Untersuchungsart aus.",
  );

export const bookingSelectionSchema = z
  .object({
    mode: bookingModeSchema,
    examId: examinationIdSchema,
    locationId: z.string(),
    participants: z.number().int(),
  })
  .superRefine(({ mode, locationId, participants }, context) => {
    const availableLocations =
      mode === "einzel" ? ["praxis"] : Object.keys(locations);
    if (!availableLocations.includes(locationId)) {
      context.addIssue({
        code: "custom",
        path: ["locationId"],
        message: "Bitte wählen Sie einen verfügbaren Durchführungsort aus.",
      });
    }

    if (
      mode === "sammel" &&
      (participants < 2 || participants > 50)
    ) {
      context.addIssue({
        code: "custom",
        path: ["participants"],
        message: "Bitte wählen Sie eine Personenzahl zwischen 2 und 50 aus.",
      });
    }
  });

function parseBookingDate(value: string) {
  const date = parseISO(value);
  if (
    Number.isNaN(date.getTime()) ||
    format(date, "yyyy-MM-dd") !== value
  ) {
    return undefined;
  }
  return date;
}

export function createBookingDaySchema(today?: Date) {
  return z
    .string()
    .min(1, "Bitte wählen Sie einen Wunschtag aus.")
    .refine(
      (value) => {
        const date = parseBookingDate(value);
        return (
          !!date &&
          (!today || date >= today) &&
          weekdays.includes(getDay(date))
        );
      },
      "Bitte wählen Sie einen zukünftigen Werktag (Mo–Fr).",
    );
}

export function isSlotTaken(date: Date, slot: string) {
  const seed = date.getDate() + Number(slot.slice(0, 2)) + Number(slot.slice(3));
  return seed % 4 === 0;
}

export function createBookingScheduleSchema(today?: Date) {
  return z
    .object({
      dateValue: createBookingDaySchema(today),
      slot: z
        .string()
        .min(1, "Bitte wählen Sie eine Uhrzeit aus.")
        .refine(
          (value) => slotTimes.includes(value),
          "Bitte wählen Sie eine verfügbare Uhrzeit aus.",
        ),
    })
    .superRefine(({ dateValue, slot }, context) => {
      const date = parseBookingDate(dateValue);
      if (date && slotTimes.includes(slot) && isSlotTaken(date, slot)) {
        context.addIssue({
          code: "custom",
          path: ["slot"],
          message: "Diese Uhrzeit ist nicht verfügbar. Bitte wählen Sie eine andere.",
        });
      }
    });
}

const requiredText = (label: string) =>
  z.string().trim().min(1, `Bitte geben Sie ${label} ein.`);

const bookingContactFieldsSchema = z.object({
  firstName: requiredText("Ihren Vornamen"),
  lastName: requiredText("Ihren Nachnamen"),
  birth: z
    .string()
    .min(1, "Bitte geben Sie Ihr Geburtsdatum an.")
    .refine(
      (value) => !!parseBookingDate(value),
      "Bitte geben Sie ein gültiges Geburtsdatum ein.",
    )
    .refine(
      (value) => {
        const birthDate = parseBookingDate(value);
        return !birthDate || birthDate <= subYears(startOfDay(new Date()), 10);
      },
      "Das Geburtsdatum muss mindestens 10 Jahre zurückliegen.",
    ),
  email: requiredText("eine E-Mail-Adresse").pipe(
    z.email("Bitte geben Sie eine gültige E-Mail-Adresse ein."),
  ),
  phone: requiredText("eine Telefonnummer"),
  language: z.enum(languages, {
    error: "Bitte wählen Sie eine Sprache aus.",
  }),
  company: z.string(),
  contactPerson: z.string(),
});

export const bookingDetailsSchema = bookingContactFieldsSchema
  .extend({
    mode: bookingModeSchema,
    payer: bookingPayerSchema,
  })
  .superRefine(({ mode, company, contactPerson }, context) => {
    if (mode === "sammel" && !company.trim()) {
      context.addIssue({
        code: "custom",
        path: ["company"],
        message: "Bitte geben Sie ein Unternehmen an.",
      });
    }
    if (mode === "sammel" && !contactPerson.trim()) {
      context.addIssue({
        code: "custom",
        path: ["contactPerson"],
        message: "Bitte geben Sie einen Ansprechpartner an.",
      });
    }
  });

export type BookingContactFields = z.infer<typeof bookingContactFieldsSchema>;
