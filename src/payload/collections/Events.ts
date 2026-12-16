import { slugField, type CheckboxField, type CollectionConfig, type FieldHook, type PayloadRequest, type TextField } from "payload";
import {
  BoldFeature,
  FixedToolbarFeature,
  HeadingFeature,
  InlineToolbarFeature,
  ItalicFeature,
  LinkFeature,
  OrderedListFeature,
  ParagraphFeature,
  UnorderedListFeature,
  lexicalEditor,
} from "@payloadcms/richtext-lexical";
import { allow, allowOrPublished, hiddenUnless } from "../access/collection-access";
import { can, type Person } from "../access/can";

/**
 * Who sees an Event's draft in Preview: people who can edit it. Reading drafts takes `events.read` too: without
 * it, Payload's draft read quietly returns the published version, which Preview would show as the draft.
 */
export const canPreview = (person: Person | null, doc: Record<string, unknown>) =>
  can(person, "events.update", doc) && can(person, "events.read", doc);
import { auditDelete, auditPublishing } from "../hooks/audit";
import { revalidateOnChange } from "../hooks/revalidate";
import { scheduledPublishEndpoints } from "../jobs/scheduled-publish";

export const EVENTS_TAG = "events";

/** What kind of gathering an Event is. Shown as the Event's format. */
export const eventKinds = [
  "Conference",
  "Summit",
  "Gala",
  "Panel",
  "Workshop",
  "Hackathon",
  "Meetup",
  "Community day",
  "Delegation",
  "Launch",
  "Showcase",
  "Quantum Fellows",
] as const;

/** Qubit-IL's part in an Event. */
export const eventRoles = ["Organizer", "Co-host", "Partner", "Community partner", "Speaker", "Moderator"] as const;

const options = (labels: readonly string[]) => labels.map((label) => ({ label, value: label }));

/** A title as a web address: lowercase letters and digits, each run of anything else one dash ("Q2B — Tel Aviv" → "q2b-tel-aviv"). */
export const toWebAddress = (title: string) =>
  title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

/**
 * The first of `base`, `base-2`, `base-3`… that no other Event uses. Web addresses are unique, so a second
 * "Quantum Night" gets quantum-night-2 rather than failing to save.
 */
const freeWebAddress = async (req: PayloadRequest, base: string, id?: number | string) => {
  const { docs } = await req.payload.find({
    collection: "events",
    where: { and: [{ slug: { like: base } }, ...(id === undefined ? [] : [{ id: { not_equals: id } }])] },
    select: { slug: true },
    pagination: false,
    depth: 0,
    overrideAccess: true,
    req,
  });
  const taken = new Set(docs.map((d) => d.slug));
  let address = base;
  for (let n = 2; taken.has(address); n++) address = `${base}-${n}`;
  return address;
};

const publishing = auditPublishing("title");
const revalidate = revalidateOnChange(EVENTS_TAG);

const isTba = (data: unknown) => Boolean((data as { dateToBeAnnounced?: boolean } | undefined)?.dateToBeAnnounced);

/**
 * A gathering Qubit-IL organizes or takes part in, with its own page at /events/<slug>.
 * "Upcoming" isn't stored: the site works it out from the date (src/lib/events.ts).
 */
export const Events: CollectionConfig = {
  slug: "events",
  labels: { singular: "Event", plural: "Events" },
  admin: {
    useAsTitle: "title",
    defaultColumns: ["title", "date", "place", "kind", "_status"],
    hidden: hiddenUnless("events.update"),
    // The Preview button: opens the unpublished page, which shows it only to people who can edit this Event.
    preview: (doc, { req }) => (canPreview(req.user as Person | null, doc) ? `/preview/events/${doc.id}` : null),
    components: {
      edit: {
        // Schedule and Unpublish in the Publish button's ▾ menu; no scheduled unpublish.
        PublishButton: "/payload/admin/PublishMenu#PublishMenu",
        UnpublishButton: "/payload/admin/PublishMenu#NoUnpublishButton",
      },
    },
  },
  defaultSort: "-date",
  // For the Schedule drawer: is the draft publishable now, and which scheduled publishes failed.
  endpoints: scheduledPublishEndpoints("events"),
  // Draft / Published, with autosave: changes are kept as a draft until Publish.
  // The Publish button's ▾ → Schedule queues the publish; the scheduler runs it (src/payload/jobs/scheduled-publish.ts).
  versions: { drafts: { autosave: true, schedulePublish: { timeFormat: "HH:mm", timeIntervals: 15 } }, maxPerDoc: 50 },
  access: {
    // Everyone sees published Events; drafts only with the Permission.
    read: allowOrPublished("events.read"),
    // Version history holds drafts, so it needs the Permission.
    readVersions: allow("events.read"),
    create: allow("events.create"),
    update: allow("events.update"),
    delete: allow("events.delete"),
  },
  fields: [
    // Main column: title and subtitle, main image, when and where, summary, About, gallery last.
    { name: "title", type: "text", required: true },
    { name: "subtitle", type: "text", admin: { description: "One line under the title. Optional." } },
    { name: "image", label: "Main image", type: "upload", relationTo: "media", required: true },
    {
      type: "collapsible",
      label: "When and where",
      fields: [
        {
          name: "dateToBeAnnounced",
          label: "Date to be announced",
          type: "checkbox",
          defaultValue: false,
        },
        {
          type: "row",
          fields: [
            {
              name: "date",
              label: "Start date",
              type: "date",
              admin: { date: { pickerAppearance: "dayOnly", displayFormat: "d MMM yyyy" }, condition: (data) => !isTba(data) },
              // Required unless the date is to be announced. (Payload doesn't validate drafts, so autosave never trips it.)
              validate: (value: unknown, { data }: { data: unknown }) =>
                Boolean(value) || isTba(data) || "Pick a start date, or tick Date to be announced.",
            },
            {
              name: "end",
              label: "End date",
              type: "date",
              admin: {
                date: { pickerAppearance: "dayOnly", displayFormat: "d MMM yyyy" },
                condition: (data) => !isTba(data),
                description: "Only for Events that last several days.",
              },
            },
            { name: "time", type: "text", admin: { description: "Local time, such as 17:00–19:30. Optional." } },
          ],
        },
        {
          type: "row",
          fields: [
            { name: "place", type: "text", required: true, admin: { description: "Venue, city, or Online." } },
            { name: "address", type: "text", admin: { description: "Street address. Adds a Google Maps link." } },
          ],
        },
      ],
    },
    {
      name: "summary",
      type: "textarea",
      admin: { description: "Two or three sentences shown on the Event's card. Optional." },
    },
    {
      name: "about",
      label: "About",
      type: "richText",
      editor: lexicalEditor({
        features: [
          ParagraphFeature(),
          HeadingFeature({ enabledHeadingSizes: ["h3"] }),
          BoldFeature(),
          ItalicFeature(),
          UnorderedListFeature(),
          OrderedListFeature(),
          // Web addresses only; no links to other records.
          LinkFeature({ enabledCollections: [] }),
          FixedToolbarFeature(),
          InlineToolbarFeature(),
        ],
      }),
    },
    {
      name: "links",
      type: "array",
      admin: { description: "Further links shown under the About text, such as the conference website." },
      fields: [
        {
          type: "row",
          fields: [
            { name: "label", type: "text", required: true },
            { name: "href", label: "Address", type: "text", required: true },
          ],
        },
      ],
    },
    {
      name: "gallery",
      type: "array",
      labels: { singular: "Photo", plural: "Photos" },
      admin: {
        description: "Photos from the Event, in the order shown. Drag a row to move it; open it to add a caption.",
        // Collapsed rows keep a gallery of 60 photos short enough to drag through.
        initCollapsed: true,
        components: {
          beforeInput: ["/payload/admin/GalleryUpload#GalleryUpload"],
          RowLabel: "/payload/admin/GalleryRowLabel#GalleryRowLabel",
        },
      },
      fields: [
        { name: "image", type: "upload", relationTo: "media", required: true },
        { name: "caption", type: "text" },
      ],
    },

    // Side panel: kind, Qubit-IL's part, registration, invitation only.
    // Payload's slug field: made from the title until the Event is first published, then left alone so shared
    // links keep working. One typed by hand always wins.
    slugField({
      slugify: ({ valueToSlugify }) => toWebAddress(String(valueToSlugify ?? "")) || undefined,
      overrides: (row) => {
        // After Payload makes the address from the title, move it to the first free one (-2, -3…). Only one
        // made from the title is moved: one typed by hand that's taken is refused, so nobody's link changes silently.
        const generate = row.fields.find((f) => "name" in f && f.name === "generateSlug") as CheckboxField;
        const [makeFromTitle] = generate.hooks?.beforeChange ?? [];
        const makeFree: FieldHook = async (args) => {
          const result = await makeFromTitle(args);
          const { data, originalDoc, req } = args;
          const made = data?.slug;
          if (data && typeof made === "string" && made && made !== originalDoc?.slug && made === toWebAddress(String(data.title ?? ""))) {
            data.slug = await freeWebAddress(req, made, originalDoc?.id);
          }
          return result;
        };
        generate.hooks = { ...generate.hooks, beforeChange: [makeFree] };

        const slug = row.fields.find((f) => "name" in f && f.name === "slug") as TextField;
        slug.label = "Web address";
        // Our own rule replaces Payload's "required" check, so it must refuse an empty address itself. (Drafts
        // aren't validated, so autosave never trips it.)
        slug.validate = (value: string | null | undefined) =>
          !value
            ? "Add a web address: lowercase letters, numbers and dashes, such as golden-qubit-2026."
            : /^[a-z0-9]+(-[a-z0-9]+)*$/.test(value) || "Use lowercase letters, numbers and dashes, such as golden-qubit-2026.";
        slug.admin = {
          ...slug.admin,
          description: "The page is at /events/<web address>. Made from the title until the first publish; changing it later breaks shared links.",
        };
        return row;
      },
    }),
    { name: "kind", type: "select", options: options(eventKinds), admin: { position: "sidebar" } },
    { name: "role", label: "Qubit-IL's part", type: "select", options: options(eventRoles), admin: { position: "sidebar" } },
    { name: "organizer", type: "text", admin: { position: "sidebar", description: "Who runs it, when it isn't Qubit-IL." } },
    { name: "registrationLink", type: "text", admin: { position: "sidebar", description: "Shown while registration is open." } },
    {
      name: "registrationNote",
      type: "text",
      admin: { position: "sidebar", description: "Replaces \"Save your seat. Places are limited.\" Optional." },
    },
    {
      name: "registrationCode",
      type: "text",
      admin: { position: "sidebar", description: "A code visitors enter on an outside registration form. Optional." },
    },
    { name: "invitationOnly", type: "checkbox", defaultValue: false, admin: { position: "sidebar" } },
    {
      name: "legacyId",
      label: "Old site id",
      type: "text",
      index: true,
      admin: { position: "sidebar", readOnly: true, description: "Links to the old site's page redirect here." },
    },
  ],
  hooks: {
    beforeChange: [
      ...publishing.beforeChange,
      ({ data }) => {
        // A date to be announced has no dates, so the Event stays upcoming.
        if (data.dateToBeAnnounced) {
          data.date = null;
          data.end = null;
        }
        return data;
      },
    ],
    afterChange: [...publishing.afterChange, ...revalidate.afterChange],
    afterDelete: [auditDelete("title"), ...revalidate.afterDelete],
  },
};
