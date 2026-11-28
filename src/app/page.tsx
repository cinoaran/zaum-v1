import Link from "next/link";
import {
  ArrowRight,
  Briefcase,
  Car,
  CalendarCheck,
  MessageCircle,
  Plane,
  ShieldCheck,
  Stethoscope,
  UserRound,
  Video,
  UserGroup,
  Ambulance,
  FolderUsers,
  HeartPlus,
} from "lucide-react";
import {buttonVariants} from "@/components/ui/button";
import {DigitalCarePreview} from "@/components/digital-care-preview";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

const trustItems = [
  {icon: UserGroup, label: "+700", titel: "Einsatzteams"},
  {icon: Ambulance, label: "+150", titel: "Mobile Kliniken"},
  {icon: FolderUsers, label: "+450 K", titel: "Berichte"},
  {icon: HeartPlus, label: "+2500", titel: "Zufriedene Kunden"},
];

const services = [
  {
    icon: Stethoscope,
    title: "Arbeitsmedizin",
    text: "Vorsorge, Eignungsuntersuchungen und Betreuung nach ArbMedVV – rechtssicher und unkompliziert.",
    href: "/portfolio#arbeitsmedizin",
  },
  {
    icon: ShieldCheck,
    title: "Arbeitssicherheit",
    text: "Externe Fachkräfte, Gefährdungsbeurteilungen und praktische Unterstützung für mehr Sicherheit im Betrieb.",
    href: "/portfolio#arbeitssicherheit",
  },
  {
    icon: Plane,
    title: "Reisemedizin",
    text: "Individuelle Beratung zu gesundheitlichen Fragen und Vorsorge vor Ihrer Reise.",
    href: "/portfolio#reisemedizin",
  },
  {
    icon: MessageCircle,
    title: "Beratung",
    text: "Persönliche Beratung zu arbeitsmedizinischen Fragen und Gesundheitsschutz im Unternehmen.",
    href: "/portfolio#beratung",
  },
  {
    icon: Car,
    title: "Verkehrsmedizin",
    text: "Führerschein-Gutachten und Tauglichkeitsuntersuchungen für Fahrer und Berufskraftfahrer.",
    href: "/portfolio#verkehrsmedizin",
  },
];

const buttonPrimary = buttonVariants({size: "lg"});
const buttonSecondary = buttonVariants({variant: "outline", size: "lg"});

export default function Home() {
  return (
    <>
      <section className="bg-surface">
        <div className="mx-auto w-full max-w-page px-6 pt-16 pb-12 text-center md:pt-24">
          <h1 className="mx-auto max-w-3xl font-heading text-3xl font-bold text-dark sm:text-4xl md:text-5xl">
            Arbeits-, Umwelt- und Verkehrsmedizin in Berlin – persönlich &
            digital.
          </h1>
          <p className="mx-auto mt-5 max-w-2xl font-sans text-base leading-relaxed text-muted-foreground md:text-lg">
            Wir begleiten Menschen und Unternehmen mit medizinischer Expertise,
            klaren Abläufen und Terminen, die zu Ihrem Alltag passen.
          </p>

          <div className="mt-12 grid gap-6 text-left md:grid-cols-2">
            <Card className="[--card-spacing:--spacing(8)] shadow-card">
              <CardHeader>
                <span className="mb-2 flex size-12 items-center justify-center rounded-lg bg-secondary text-primary">
                  <UserRound className="size-6" aria-hidden />
                </span>
                <CardTitle className="text-2xl font-semibold text-dark">
                  <h2>Für Privatpersonen</h2>
                </CardTitle>
              </CardHeader>
              <CardContent className="flex-1">
                <CardDescription className="text-base leading-relaxed">
                  Führerscheinuntersuchungen, Tauglichkeitsprüfungen und
                  ärztliche Atteste – schnell, verständlich und ohne lange
                  Wartezeiten.
                </CardDescription>
              </CardContent>
              <CardFooter className="border-t-0 bg-transparent">
                <Link href="/bookings?type=einzel" className={buttonSecondary}>
                  <CalendarCheck aria-hidden />
                  Online Einzeltermin wählen
                </Link>
              </CardFooter>
            </Card>

            <Card className="[--card-spacing:--spacing(8)] shadow-card">
              <CardHeader>
                <span className="mb-2 flex size-12 items-center justify-center rounded-lg bg-secondary text-primary">
                  <Briefcase className="size-6" aria-hidden />
                </span>
                <CardTitle className="text-2xl font-semibold text-dark">
                  <h2>Für Unternehmen</h2>
                </CardTitle>
              </CardHeader>
              <CardContent className="flex-1">
                <CardDescription className="text-base leading-relaxed">
                  Betriebsärztliche und sicherheitstechnische Betreuung nach
                  gesetzlichen Vorgaben – passgenau für Ihre Betriebsgröße.
                </CardDescription>
              </CardContent>
              <CardFooter className="flex-wrap gap-3 border-t-0 bg-transparent">
                <Link href="/needs-assessment" className={buttonPrimary}>
                  Betreuungsbedarf berechnen
                </Link>
                <Link href="/bookings?type=sammel" className={buttonSecondary}>
                  Online Gruppentermin wählen
                </Link>
              </CardFooter>
            </Card>
          </div>

          <ul className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
            {trustItems.map(({icon: Icon, label, titel}) => (
              <li
                key={label}
                className="flex items-center justify-center gap-5 rounded-xl border border-border bg-card px-4 py-3 text-2xl font-medium text-dark"
              >
                <div className="flex flex-col gap-2 items-center flex-1">
                  <h2 className="font-semibold text-[1.0rem]">{titel}</h2>
                  <hr className="bg-accent size-0.5 w-full" />
                  <div className="flex items-center justify-center gap-5">
                    <Icon
                      className="size-12 shrink-0 text-primary flex-1"
                      aria-hidden
                    />
                    <p className="text-3xl">{label}</p>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section id="leistungen" className="bg-background py-section">
        <div className="mx-auto w-full max-w-page px-6">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="font-heading text-3xl font-bold text-dark md:text-4xl">
              Gesundheit, die Arbeit möglich macht.
            </h2>
            <p className="mt-4 text-muted-foreground">
              Unsere Leistungen im Überblick – für sichere Arbeitsplätze und
              gesunde Mitarbeitende.
            </p>
          </div>

          <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {services.map(({icon: Icon, title, text, href}) => (
              <Card
                key={title}
                className="[--card-spacing:--spacing(7)] shadow-card transition-shadow hover:shadow-card-hover"
              >
                <CardHeader>
                  <span className="mb-2 flex size-12 items-center justify-center rounded-lg bg-secondary text-primary">
                    <Icon className="size-6" aria-hidden />
                  </span>
                  <CardTitle className="text-xl font-semibold text-dark">
                    <h3>{title}</h3>
                  </CardTitle>
                </CardHeader>
                <CardContent className="flex-1">
                  <CardDescription className="text-base leading-relaxed">
                    {text}
                  </CardDescription>
                </CardContent>
                <CardFooter className="border-t-0 bg-transparent">
                  <Link
                    href={href}
                    className="inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:text-primary/80"
                  >
                    Mehr erfahren
                    <ArrowRight className="size-4" aria-hidden />
                  </Link>
                </CardFooter>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-surface py-section">
        <div className="mx-auto w-full max-w-page px-6">
          <Card className="[--card-spacing:--spacing(7)] shadow-card md:[--card-spacing:--spacing(8)]">
            <CardHeader>
              <span className="mb-2 flex size-12 items-center justify-center rounded-lg bg-secondary text-primary">
                <Video className="size-6" aria-hidden />
              </span>
              <CardTitle className="text-xl font-semibold text-dark">
                <h2>Digitale Versorgung</h2>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <DigitalCarePreview />
            </CardContent>
          </Card>
        </div>
      </section>
    </>
  );
}
