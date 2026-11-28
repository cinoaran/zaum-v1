// Orientierungswerte nach DGUV Vorschrift 2, Anlage 1 (Grundbetreuung, Std. je gewichtetem Beschäftigten und Jahr).
// Die Listen sind bewusst als reine Daten gehalten, damit sie später per JSON ersetzt werden können.

export type GroupId = 1 | 2 | 3;

export const groupHours: Record<GroupId, number> = { 1: 2.5, 2: 1.5, 3: 0.5 };

export const branches: { id: string; label: string; group: GroupId }[] = [
  { id: "bau", label: "Baugewerbe / Handwerk (Bau)", group: 1 },
  { id: "produktion", label: "Produktion / Metall / Chemie", group: 1 },
  { id: "logistik", label: "Logistik / Lager / Transport", group: 1 },
  { id: "abfall", label: "Abfallwirtschaft / Entsorgung", group: 1 },
  { id: "landwirtschaft", label: "Land- und Forstwirtschaft", group: 1 },
  { id: "handel", label: "Einzelhandel / Großhandel", group: 2 },
  { id: "gastro", label: "Gastronomie / Hotellerie", group: 2 },
  { id: "pflege", label: "Pflege / Gesundheitswesen", group: 2 },
  { id: "kfz", label: "Kfz-Werkstatt / Handwerk (Ausbau)", group: 2 },
  { id: "reinigung", label: "Reinigung / Gebäudeservice", group: 2 },
  { id: "bildung", label: "Bildung / Kita / Schule", group: 2 },
  { id: "buero", label: "Büro / IT", group: 3 },
  { id: "verwaltung", label: "Verwaltung / Behörden", group: 3 },
  { id: "beratung", label: "Beratung / Finanzen / Versicherung", group: 3 },
  { id: "medien", label: "Medien / Agentur / Kreativ", group: 3 },
];

export const workTimeClasses = [
  { id: "full", label: "> 30 Std. / Woche", factor: 1 },
  { id: "part", label: "20–30 Std. / Woche", factor: 0.75 },
  { id: "mini", label: "< 20 Std. / Woche", factor: 0.5 },
] as const;

export const activities: { id: string; label: string; g: string[] }[] = [
  { id: "bildschirm", label: "Büro / Bildschirmarbeit", g: ["G37"] },
  { id: "laerm", label: "Lärm", g: ["G20"] },
  { id: "feuchtarbeit", label: "Feuchtarbeit / Haut", g: ["G24"] },
  { id: "atemwegssens", label: "Atemwegssensibilisierung", g: ["G23"] },
  { id: "vibration", label: "Vibration", g: ["G46"] },
  { id: "fasern", label: "Fasern (Asbest / KMF)", g: ["G1.2", "G1.4"] },
  { id: "atemschutz2", label: "Atemschutz Gruppe 2", g: ["G26"] },
  { id: "fahr", label: "Fahr- und Steuertätigkeiten", g: ["G25"] },
  { id: "gefahrstoffe", label: "Gefahrstoffe", g: ["G27"] },
  { id: "infektion", label: "Infektionsgefährdung", g: ["G42"] },
  { id: "ausland", label: "Auslandstätigkeit", g: ["G35"] },
  { id: "uv", label: "UV / Sonne", g: ["G24"] },
  { id: "muskel", label: "Muskel-Skelett", g: ["G46"] },
  { id: "staub", label: "Staub", g: ["G1.1", "G1.4"] },
  { id: "atemschutz1", label: "Atemschutz Gruppe 1", g: ["G26"] },
  { id: "atemschutz3", label: "Atemschutz Gruppe 3", g: ["G26"] },
  { id: "absturz", label: "Absturzgefährdung", g: ["G41"] },
];
