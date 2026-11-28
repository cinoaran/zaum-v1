"use client";

import Link from "next/link";
import {usePathname} from "next/navigation";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";

const pageTitles: Record<string, string> = {
  "/bookings": "Online-Termin buchen",
  "/needs-assessment": "Betreuungsbedarf berechnen",
  "/portfolio": "Leistungen",
};

export function RouteBreadcrumbs() {
  const pathname = usePathname();
  const pageTitle = pageTitles[pathname];

  if (!pageTitle) return null;

  return (
    <div className="border-b bg-background">
      <div className="mx-auto w-full max-w-page px-6 py-3">
        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbLink render={<Link href="/" />}>
                Startseite
              </BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbPage>{pageTitle}</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
      </div>
    </div>
  );
}
