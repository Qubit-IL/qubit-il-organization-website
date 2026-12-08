import type { Metadata } from "next";
import { site } from "@/config/site";
import { SiteDocument } from "@/components/layout/SiteDocument";
import NotFound from "./(frontend)/not-found";

// The app has two root layouts (the site and /admin), so unmatched URLs render here, outside both.
export const metadata: Metadata = {
  title: `Page not found | ${site.name}`,
  robots: { index: false },
};

export default function GlobalNotFound() {
  return (
    <SiteDocument>
      <NotFound />
    </SiteDocument>
  );
}
