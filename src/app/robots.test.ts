import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("next/font/google", () => ({
  Roboto: () => ({ variable: "" }),
  Roboto_Slab: () => ({ variable: "" }),
}));

vi.mock("@/lib/utils", () => ({ cn: () => "" }));
vi.mock("@/components/mobile-nav", () => ({ MobileNav: () => null }));
vi.mock("@/components/route-breadcrumbs", () => ({
  RouteBreadcrumbs: () => null,
}));

afterEach(() => {
  vi.unstubAllEnvs();
  vi.resetModules();
});

describe("Indexierungssteuerung", () => {
  it.each([
    { value: undefined, allowed: false },
    { value: "false", allowed: false },
    { value: "true", allowed: true },
  ])("berücksichtigt NEXT_PUBLIC_ALLOW_INDEXING=$value", async ({ value, allowed }) => {
    vi.stubEnv("NEXT_PUBLIC_ALLOW_INDEXING", value);
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://example.test");
    vi.resetModules();

    const [{ default: robots }, { metadata }] = await Promise.all([
      import("./robots"),
      import("./layout"),
    ]);
    const result = robots();

    expect(result.rules).toEqual({ userAgent: "*", allow: "/" });
    if (allowed) {
      expect(result.sitemap).toBe("https://example.test/sitemap.xml");
    } else {
      expect(result).not.toHaveProperty("sitemap");
    }
    expect(metadata.robots).toEqual({ index: allowed, follow: allowed });
  });
});
