import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/ui/PageHeader";
import { Section, externalProps, type } from "@/components/ui/primitives";
import { site } from "@/config/site";
import { ContactForm } from "./ContactForm";

export const metadata: Metadata = {
  title: "Contact us",
  description: "Join the community, become a member or partner, apply to our programs, or get in touch.",
};

export default function ContactPage() {
  return (
    <>
      <PageHeader
        eyebrow="Get involved"
        title="Get involved"
        intro="There are many ways to be part of Israel's quantum community: join as a member, partner with us, apply to Leap or Quantum Fellows, or request a workshop. Send us a message and we'll get back to you."
      />
      <Section id="contact">
        <div className="grid gap-12 lg:grid-cols-[1fr_2fr] lg:gap-20">
          <aside className="space-y-8 text-muted">
            <div>
              <h2 className={type.label}>Email</h2>
              <a href={`mailto:${site.contactEmail}`} className="mt-1 block text-accent hover:underline">
                {site.contactEmail}
              </a>
            </div>
            <div>
              <h2 className={type.label}>Follow us</h2>
              <ul className="mt-1 space-y-1">
                {site.social.map((s) => (
                  <li key={s.href}>
                    <a href={s.href} {...externalProps(s.href)} className="hover:text-ink hover:underline">
                      {s.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h2 className={type.label}>Newsletter</h2>
              <a href={site.newsletterUrl} {...externalProps(site.newsletterUrl)} className="mt-1 block text-accent hover:underline">
                Subscribe to Weekly Quantum News
              </a>
            </div>
            <p className={type.small}>
              We only use your details to reply. See our <Link href="/privacy" className="text-accent underline">privacy policy</Link>.
            </p>
          </aside>
          <ContactForm />
        </div>
      </Section>
    </>
  );
}
