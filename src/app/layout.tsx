import type {Metadata} from "next";
import Link from "next/link";
import {Roboto, Roboto_Slab} from "next/font/google";
import "./globals.css";
import {cn} from "@/lib/utils";
import {ALLOW_INDEXING} from "../lib/site-config";
import {MobileNav} from "@/components/mobile-nav";
import {RouteBreadcrumbs} from "@/components/route-breadcrumbs";

const roboto = Roboto({
  variable: "--font-roboto",
  weight: ["400", "500", "700"],
  subsets: ["latin"],
});

const robotoSlab = Roboto_Slab({
  variable: "--font-roboto-slab",
  weight: ["500", "600", "700"],
  subsets: ["latin"],
});

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ??
  "process.env.NEXT_PUBLIC_SITE_URL_PROTOTYPE";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "ZAUM Berlin – Arbeits-, Umwelt- und Verkehrsmedizin",
    template: "%s | ZAUM Berlin",
  },
  description:
    "Arbeits-, Umwelt- und Verkehrsmedizin in Berlin – persönlich und digital. Betriebsärztliche Betreuung für Unternehmen, Untersuchungen für Privatpersonen.",
  alternates: {canonical: "/"},
  openGraph: {
    siteName: "ZAUM Berlin",
    locale: "de_DE",
    type: "website",
  },
  // TODO(Go-Live): NEXT_PUBLIC_ALLOW_INDEXING auf "true" setzen, sobald die
  // Seite öffentlich indexiert werden soll (finale Domain, Inhalte freigegeben).
  // Gleichzeitig NEXT_PUBLIC_SITE_URL auf die echte Domain setzen und neu
  // deployen. Danach in der Google Search Console prüfen, ob noindex entfernt ist.
  robots: ALLOW_INDEXING
    ? {index: true, follow: true}
    : {index: false, follow: false},
};

const navItems = [
  {href: "/", label: "Startseite"},
  {href: "/portfolio", label: "Leistungen"},
  {href: "/needs-assessment", label: "Betreuungsbedarf"},
];

export default function RootLayout({children}: LayoutProps<"/">) {
  return (
    <html
      lang="de"
      className={cn(roboto.variable, robotoSlab.variable, "h-full antialiased")}
    >
      <body className="min-h-full flex flex-col bg-background font-sans text-foreground">
        <header className="sticky top-0 z-50 border-b border-border bg-white/90 backdrop-blur">
          <div className="mx-auto flex h-16 w-full max-w-page items-center justify-between px-6">
            <Link
              href="/"
              className="font-heading text-xl font-bold tracking-tight text-dark"
            >
              ZAUM Berlin
            </Link>
            <nav aria-label="Hauptnavigation" className="hidden md:block">
              <ul className="flex items-center gap-8 text-sm font-medium text-foreground">
                {navItems.map((item) => (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className="transition-colors hover:text-primary"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
            <MobileNav items={navItems} />
          </div>
          <RouteBreadcrumbs />
        </header>

        <main className="flex-1">{children}</main>

        <footer className="bg-dark text-white/80">
          <div className="mx-auto grid w-full max-w-page gap-10 px-6 py-14 md:grid-cols-3">
            <div>
              <p className="font-heading text-xl font-bold text-white">
                ZAUM Berlin
              </p>
              <p className="mt-3 max-w-xs text-sm leading-relaxed">
                Medizin, die zuhört. Betriebs- und arbeitsmedizinische Betreuung
                für Menschen und Unternehmen.
              </p>
            </div>
            <nav aria-label="Footer-Navigation">
              <p className="text-sm font-medium text-white">Navigation</p>
              <ul className="mt-3 space-y-2 text-sm">
                {navItems.map((item) => (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className="transition-colors hover:text-white"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
            <div>
              <p className="text-sm font-medium text-white">Rechtliches</p>
              <ul className="mt-3 space-y-2 text-sm">
                <li>
                  <Link href="/impressum" className="hover:text-white">
                    Impressum
                  </Link>
                </li>
                <li>
                  <Link href="/datenschutz" className="hover:text-white">
                    Datenschutz
                  </Link>
                </li>
              </ul>
            </div>
          </div>
          <div className="border-t border-white/10 py-5 text-center text-xs text-white/60">
            © 2026 ZAUM Berlin
          </div>
        </footer>
      </body>
    </html>
  );
}
