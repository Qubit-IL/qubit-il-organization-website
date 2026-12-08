import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/PageHeader";
import { Section, type } from "@/components/ui/primitives";
import { site } from "@/config/site";

export const metadata: Metadata = {
  title: "Privacy policy",
  description: `How ${site.name} handles the personal information you share through this website.`,
};

/** Template only — have this reviewed for your jurisdiction before launch. */
export default function PrivacyPage() {
  return (
    <>
      <PageHeader title="Privacy policy" intro="Last updated: November 2026" />
      <Section id="policy">
        <div className={type.prose}>
          <p>
            This template explains how {site.name} handles personal information. Replace it with a policy reviewed for
            your organization and jurisdiction before launch.
          </p>
          <h2>What we collect</h2>
          <p>
            When you use our contact form we collect your name, email address and message. We use them only to respond to
            you. Messages are delivered to us through our email provider, Resend.
          </p>
          <h2>Website analytics</h2>
          <p>
            We use Vercel Web Analytics to count page views and see which pages are useful. It does not use cookies, does
            not track you across other websites, and does not collect your name, email or IP address. Visits are counted
            in aggregate only, so the data cannot be used to identify you.
          </p>
          <h2>How long we keep it</h2>
          <p>Messages are kept for as long as needed to handle your request, and no longer than 24 months.</p>
          <h2>Your rights</h2>
          <p>
            You can ask us to access, correct or delete your data at any time by writing to{" "}
            <a href={`mailto:${site.contactEmail}`}>{site.contactEmail}</a>.
          </p>
        </div>
      </Section>
    </>
  );
}
