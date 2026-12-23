import type { Payload } from "payload";
import type { Company, Media } from "@/payload-types";

/** One Company's logo in a logo grid. */
export type LogoCard = {
  name: string;
  /** The logo's address. */
  logo: string;
  /** The Company's website, when it has one. */
  href?: string;
};

/** The logo grids of the ecosystem and About pages, each in display order. */
export type Directory = {
  members: LogoCard[];
  partners: LogoCard[];
  /** Business Companies, except Partners that aren't Members (such as a sponsoring bank). */
  businesses: LogoCard[];
  academia: LogoCard[];
};

/** Null when the Company's logo is gone (its Media was deleted), so it's left out rather than crash the page. */
function toLogoCard(company: Company): LogoCard | null {
  const logo = company.logo as Media | null;
  if (!logo?.url) return null;
  return { name: company.name, logo: logo.url, href: company.website || undefined };
}

/**
 * Published Companies, sorted into the pages' logo grids.
 * A public read of published records, so it skips access checks.
 */
export async function findPublishedDirectory(payload: Payload): Promise<Directory> {
  const { docs } = await payload.find({
    collection: "companies",
    where: { _status: { equals: "published" } },
    sort: ["order", "name"],
    depth: 1,
    limit: 0,
    pagination: false,
  });
  const directory: Directory = { members: [], partners: [], businesses: [], academia: [] };
  for (const company of docs) {
    const card = toLogoCard(company);
    if (!card) continue;
    if (company.member) directory.members.push(card);
    if (company.partner) directory.partners.push(card);
    if (company.kind === "academia") directory.academia.push(card);
    else if (company.member || !company.partner) directory.businesses.push(card);
  }
  return directory;
}
