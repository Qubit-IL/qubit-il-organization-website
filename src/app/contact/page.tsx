import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/ui/PageHeader";
import { Container } from "@/components/ui/primitives";
import { site } from "@/config/site";
import { ContactForm } from "./ContactForm";

export const metadata: Metadata = {
  title: "Contact us",
  description: "Get in touch about membership, grants, partnerships or press.",
};

export default function ContactPage() {
  return (
    <>
      <PageHeader
        eyebrow="Get involved"
        title="Let's build the quantum future together"
        intro="Questions about membership, grants, partnerships or press? Send us a message and we'll reply within a few working days."
      />
      <Container className="grid gap-12 py-16 sm:py-20 lg:grid-cols-[1fr_2fr] lg:gap-20">
        <aside className="space-y-8 text-muted">
          <div>
            <h2 className="text-sm font-semibold text-ink">Email</h2>
            <a href={`mailto:${site.contactEmail}`} className="mt-1 block text-accent hover:underline">
              {site.contactEmail}
            </a>
          </div>
          <div>
            <h2 className="text-sm font-semibold text-ink">Follow us</h2>
            <ul className="mt-1 space-y-1">
              {site.social.map((s) => (
                <li key={s.href}>
                  <a href={s.href} target="_blank" rel="noreferrer" className="hover:text-ink hover:underline">
                    {s.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
          <p className="text-sm">
            We only use your details to reply. See our <Link href="/privacy" className="text-accent underline">privacy policy</Link>.
          </p>
        </aside>
        <ContactForm />
      </Container>
    </>
  );
}
