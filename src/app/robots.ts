import type { MetadataRoute } from "next";
import { ALLOW_INDEXING } from "../lib/site-config";

// Der Standardwert zeigt auf die echte Domain www.zaum-berlin.de. In der
// Prototyp-Umgebung muss NEXT_PUBLIC_SITE_URL gesetzt sein, sonst verweist
// die Sitemap auf eine fremde Domain.
const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://www.zaum-berlin.de";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/" },
    // TODO(Go-Live): NEXT_PUBLIC_ALLOW_INDEXING auf "true" setzen, sobald die
    // Seite öffentlich indexiert werden soll (finale Domain, Inhalte freigegeben).
    // Gleichzeitig NEXT_PUBLIC_SITE_URL auf die echte Domain setzen und neu
    // deployen. Danach in der Google Search Console prüfen, ob noindex entfernt ist.
    ...(ALLOW_INDEXING ? { sitemap: `${siteUrl}/sitemap.xml` } : {}),
  };
}
