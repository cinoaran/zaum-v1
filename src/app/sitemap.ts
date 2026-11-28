import type { MetadataRoute } from "next";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://www.zaum-berlin.de";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: siteUrl, changeFrequency: "monthly", priority: 1 },
    { url: `${siteUrl}/bookings`, changeFrequency: "weekly", priority: 0.9 },
    {
      url: `${siteUrl}/needs-assessment`,
      changeFrequency: "monthly",
      priority: 0.8,
    },
  ];
}
