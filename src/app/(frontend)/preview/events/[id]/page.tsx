import type { Metadata } from "next";
import { Suspense } from "react";
import { headers } from "next/headers";
import { connection } from "next/server";
import { notFound } from "next/navigation";
import { getPayload } from "payload";
import config from "@payload-config";
import { EventDetail } from "@/components/events/EventDetail";
import { Container, TextLink, cx, type } from "@/components/ui/primitives";
import { relatedEvents } from "@/lib/events";
import { getEvents } from "@/payload/queries/cached";
import { findEventPreview } from "@/payload/queries/events";
import type { ActingUser } from "@/payload/access/act-as";

export const metadata: Metadata = { title: "Preview", robots: { index: false, follow: false } };

/**
 * Preview, opened from the Event's edit screen: its latest draft, shown as its page would look. It reads the
 * person's /admin login on every visit and shows not-found unless they can edit this Event, so a copied link
 * shows nothing to anyone else. Nothing here is cached.
 */
export default function EventPreviewPage({ params }: PageProps<"/preview/events/[id]">) {
  return (
    <Suspense fallback={<Container className="min-h-[60vh]" aria-hidden />}>
      <Preview params={params} />
    </Suspense>
  );
}

async function Preview({ params }: { params: PageProps<"/preview/events/[id]">["params"] }) {
  const { id } = await params;
  // Request time only, never prefetched: checking the login reads the clock (token expiry).
  await connection();
  const requestHeaders = await headers();
  const payload = await getPayload({ config });
  const { user } = await payload.auth({ headers: requestHeaders });
  const preview = await findEventPreview(payload, user as ActingUser | null, id);
  if (!preview) notFound();

  const editHref = `/admin/collections/events/${id}`;
  return (
    <>
      <div className="border-b border-line bg-surface">
        <Container className="flex flex-wrap items-center justify-between gap-x-8 gap-y-2 py-3">
          <p className={cx(type.small, "font-semibold text-ink")}>
            Preview: this is the latest draft. Visitors see the published Event.
          </p>
          <TextLink href={editHref} direction="back">
            Back to editing
          </TextLink>
        </Container>
      </div>
      {"missing" in preview ? (
        <Container className="py-20">
          <p className={type.h4}>Add a main image to preview this Event.</p>
          <p className={cx("mt-2", type.small)}>Every Event page opens with its main image.</p>
        </Container>
      ) : (
        <div className="pt-8">
          <EventDetail event={preview.event} related={relatedEvents(await getEvents(), preview.event.slug)} />
        </div>
      )}
    </>
  );
}
