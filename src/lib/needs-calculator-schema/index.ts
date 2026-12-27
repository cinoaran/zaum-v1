import { z } from "zod";
import { activities, branches } from "../needs-data";

const branchIdSchema = z
  .string()
  .refine(
    (branchId) => branches.some((branch) => branch.id === branchId),
    "Bitte wählen Sie eine Branche aus.",
  );

const countSchema = z
  .number()
  .int("Bitte geben Sie eine ganze Zahl ein.")
  .min(0, "Die Zahl darf nicht negativ sein.")
  .max(1000, "Es sind höchstens 1000 Beschäftigte je Gruppe möglich.");

const countsSchema = z
  .object({
    full: countSchema,
    part: countSchema,
    mini: countSchema,
  })
  .refine(
    (counts) => counts.full + counts.part + counts.mini > 0,
    "Bitte geben Sie mindestens eine beschäftigte Person an.",
  );

const modelSchema = z.enum(["regel", "unternehmer"], {
  error: "Bitte wählen Sie eine Betreuungsform aus.",
});

const selectedSchema = z
  .array(z.string())
  .min(1, "Bitte wählen Sie mindestens eine Tätigkeit oder Gefährdung aus.")
  .refine(
    (selected) =>
      selected.every((id) => activities.some((activity) => activity.id === id)),
    "Bitte wählen Sie nur Tätigkeiten aus der Liste aus.",
  );

const requiredText = (label: string) =>
  z.string().trim().min(1, `Bitte geben Sie ${label} ein.`);

export const needsCalculatorEmployeeSchema = z.object({
  branchId: branchIdSchema,
  counts: countsSchema,
  model: modelSchema,
});

export const needsCalculatorActivitySchema = z.object({
  selected: selectedSchema,
  ownRoom: z.boolean().nullable(),
});

export const needsCalculatorContactSchema = z.object({
  company: requiredText("einen Unternehmensnamen"),
  address: requiredText("eine Adresse oder einen Standort"),
  person: requiredText("einen Ansprechpartner"),
  email: requiredText("eine E-Mail-Adresse").pipe(
    z.email("Bitte geben Sie eine gültige E-Mail-Adresse ein."),
  ),
  phone: requiredText("eine Telefonnummer"),
  bg: z.string().trim(),
  wz: z.string().trim(),
  start: z
    .string()
    .trim()
    .regex(
      /^(?:\d{4}-(?:0[1-9]|1[0-2]))?$/,
      "Bitte wählen Sie einen gültigen Monat aus.",
    ),
});

export type NeedsCalculatorContact = z.infer<
  typeof needsCalculatorContactSchema
>;