import { beforeAll, describe, expect, it } from "vitest";
import sharp from "sharp";
import type { Payload } from "payload";
import { actAs } from "@/payload/access/act-as";
import type { User } from "@/payload-types";
import * as permissionsMigration from "@/payload/migrations/20261209_062554_permissions";
import { getTestPayload } from "./helpers/payload";
import { createPerson, load, logIn, logInWithCode, whoIs } from "./helpers/people";

let payload: Payload;
let admin: User;
let editor: User;
let author: User;
let rep: User;
let photo: number;

async function png() {
  return sharp({ create: { width: 40, height: 40, channels: 3, background: "#3366cc" } }).png().toBuffer();
}
const svg = Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="10" height="10"><rect width="10" height="10"/></svg>');

const member = (name: string, _status: "draft" | "published" = "published") =>
  ({ name, group: "team", order: 0, photo, _status }) as const;

async function auditEntries(action: string, recordTitle?: string) {
  const { docs } = await payload.find({
    collection: "audit-log",
    where: { action: { equals: action }, ...(recordTitle ? { recordTitle: { equals: recordTitle } } : {}) },
    sort: "-createdAt",
  });
  return docs;
}

beforeAll(async () => {
  payload = await getTestPayload();
  // No Roles given: the first account on an empty database becomes the Admin.
  admin = await createPerson(payload);
  editor = await createPerson(payload, { roles: ["editor"] });
  author = await createPerson(payload, { roles: ["author"] });
  rep = await createPerson(payload, { roles: ["companyRep"] });
  const data = await png();
  photo = (await payload.create({ collection: "media", data: {}, file: { data, name: "p.png", mimetype: "image/png", size: data.length } })).id;
});

describe("Accounts", () => {
  it("makes the first account on an empty database the Admin, and later ones get nothing by themselves", () => {
    expect(admin.roles).toEqual(["admin"]);
    expect(editor.roles).toEqual(["editor"]);
  });

  it("lets only the Admin change Roles and direct Permissions", async () => {
    const asEditor = actAs(payload, await load(payload, editor));
    // The Editor can't touch someone else's account at all...
    await expect(asEditor.update({ collection: "users", id: author.id, data: { roles: ["editor"] } })).rejects.toThrow();
    // ...and can't raise their own access: the fields are ignored.
    const self = await asEditor.update({
      collection: "users",
      id: editor.id,
      data: { roles: ["admin"], permissions: ["audit-log.read:all"], turnedOff: false },
    });
    expect(self.roles).toEqual(["editor"]);
    expect(self.permissions ?? []).toEqual([]);

    const asAdmin = actAs(payload, await load(payload, admin));
    const changed = await asAdmin.update({ collection: "users", id: author.id, data: { permissions: ["audit-log.read:all"] } });
    expect(changed.permissions).toEqual(["audit-log.read:all"]);
    await asAdmin.update({ collection: "users", id: author.id, data: { permissions: [] } });
  });

  it("shows everyone but the Admin only their own account", async () => {
    const asAuthor = actAs(payload, await load(payload, author));
    const { docs } = await asAuthor.find({ collection: "users" });
    expect(docs.map((d) => d.id)).toEqual([author.id]);

    const asAdmin = actAs(payload, await load(payload, admin));
    expect((await asAdmin.find({ collection: "users" })).totalDocs).toBe(4);
  });

  it("keeps Roles out of the login token, so removing one works on the person's next request", async () => {
    const person = await createPerson(payload, { roles: ["editor"] });
    const token = await logInWithCode(payload, person);
    const claims = JSON.parse(Buffer.from(token.split(".")[1], "base64url").toString());
    expect(claims).not.toHaveProperty("roles");
    expect(claims).not.toHaveProperty("permissions");
    expect(claims).not.toHaveProperty("turnedOff");

    const before = await whoIs(payload, token);
    await actAs(payload, before!).create({ collection: "team-members", data: member("Added while Editor") });

    await actAs(payload, await load(payload, admin)).update({ collection: "users", id: person.id, data: { roles: [] } });

    const after = await whoIs(payload, token);
    expect(after).not.toBeNull();
    await expect(actAs(payload, after!).create({ collection: "team-members", data: member("Added after") })).rejects.toThrow();
  });
});

describe("Team Members through the act-as-a-person wrapper", () => {
  it("lets the Admin and an Editor create, edit, publish and delete", async () => {
    for (const person of [admin, editor]) {
      const as = actAs(payload, await load(payload, person));
      const doc = await as.create({ collection: "team-members", data: member(`By ${person.email}`, "draft"), draft: true });
      await as.update({ collection: "team-members", id: doc.id, data: { title: "Edited", _status: "published" } });
      await as.delete({ collection: "team-members", id: doc.id });
    }
  });

  it("refuses Authors and Company Reps every change, and shows them only what Visitors see", async () => {
    const draft = await payload.create({ collection: "team-members", data: member("Hidden draft", "draft"), draft: true });
    const published = await payload.create({ collection: "team-members", data: member("Shown") });

    for (const person of [author, rep]) {
      const as = actAs(payload, await load(payload, person));
      await expect(as.create({ collection: "team-members", data: member("Nope") })).rejects.toThrow();
      await expect(as.update({ collection: "team-members", id: published.id, data: { title: "Nope" } })).rejects.toThrow();
      await expect(as.delete({ collection: "team-members", id: published.id })).rejects.toThrow();
      const names = (await as.find({ collection: "team-members", draft: true, limit: 0 })).docs.map((d) => d.name);
      expect(names).toContain("Shown");
      expect(names).not.toContain("Hidden draft");
    }
    expect((await payload.findByID({ collection: "team-members", id: published.id })).title ?? null).toBeNull();
    // Version history holds drafts too.
    for (const person of [author, rep]) {
      await expect(actAs(payload, await load(payload, person)).findVersions({ collection: "team-members" })).rejects.toThrow();
    }
    expect((await actAs(payload, await load(payload, editor)).findVersions({ collection: "team-members" })).totalDocs).toBeGreaterThan(0);
    await payload.delete({ collection: "team-members", id: draft.id });
  });
});

describe("Images", () => {
  it("lets the Admin and Editors upload, SVG included, and refuses Authors and Company Reps", async () => {
    const data = await png();
    const file = { data, name: "x.png", mimetype: "image/png", size: data.length };
    const svgFile = { data: svg, name: "logo.svg", mimetype: "image/svg+xml", size: svg.length };
    for (const person of [admin, editor]) {
      const as = actAs(payload, await load(payload, person));
      await as.create({ collection: "media", data: {}, file });
      await as.create({ collection: "media", data: {}, file: svgFile });
    }
    for (const person of [author, rep]) {
      await expect(actAs(payload, await load(payload, person)).create({ collection: "media", data: {}, file })).rejects.toThrow();
    }
  });

  it("refuses an SVG sent under another file type", async () => {
    const uploader = await createPerson(payload, { permissions: ["media.create:all"] });
    const as = actAs(payload, await load(payload, uploader));
    await expect(
      as.create({ collection: "media", data: {}, file: { data: svg, name: "sneaky.png", mimetype: "image/png", size: svg.length } }),
    ).rejects.toThrow(/SVG/);
  });

  it("lets someone without the SVG Permission edit an existing SVG's alt text", async () => {
    const logo = await payload.create({
      collection: "media",
      data: {},
      file: { data: svg, name: "seeded.svg", mimetype: "image/svg+xml", size: svg.length },
    });
    const editorOfImages = await createPerson(payload, { permissions: ["media.update:all"] });
    const as = actAs(payload, await load(payload, editorOfImages));
    const updated = await as.update({ collection: "media", id: logo.id, data: { alt: "Logo", mimeType: "image/svg+xml" } });
    expect(updated.alt).toBe("Logo");
  });

  it("refuses SVG to someone who may upload images but not SVG", async () => {
    const uploader = await createPerson(payload, { permissions: ["media.create:all"] });
    const as = actAs(payload, await load(payload, uploader));
    const data = await png();
    await as.create({ collection: "media", data: {}, file: { data, name: "ok.png", mimetype: "image/png", size: data.length } });
    await expect(
      as.create({ collection: "media", data: {}, file: { data: svg, name: "bad.svg", mimetype: "image/svg+xml", size: svg.length } }),
    ).rejects.toThrow(/SVG/);
  });
});

describe("Audit log", () => {
  it("records deletes, with who did it and whether it went through the Assistant", async () => {
    const asEditor = actAs(payload, await load(payload, editor));
    const a = await asEditor.create({ collection: "team-members", data: member("Deleted by hand") });
    await asEditor.delete({ collection: "team-members", id: a.id });
    const b = await asEditor.create({ collection: "team-members", data: member("Deleted via Assistant") });
    await actAs(payload, await load(payload, editor), { viaAssistant: true }).delete({ collection: "team-members", id: b.id });

    const [byHand] = await auditEntries("deleted", "Deleted by hand");
    expect(byHand).toMatchObject({ collection: "team-members", recordId: String(a.id), personEmail: editor.email, viaAssistant: false });
    const [viaAssistant] = await auditEntries("deleted", "Deleted via Assistant");
    expect(viaAssistant.viaAssistant).toBe(true);
  });

  it("records publish and unpublish, but not saving a draft of a published record", async () => {
    const as = actAs(payload, await load(payload, editor));
    const doc = await as.create({ collection: "team-members", data: member("Lifecycle", "draft"), draft: true });
    expect(await auditEntries("published", "Lifecycle")).toHaveLength(0);

    await as.update({ collection: "team-members", id: doc.id, data: { _status: "published" } });
    expect(await auditEntries("published", "Lifecycle")).toHaveLength(1);

    await as.update({ collection: "team-members", id: doc.id, data: { title: "Draft edit", _status: "draft" }, draft: true });
    expect(await auditEntries("unpublished", "Lifecycle")).toHaveLength(0);

    await as.update({ collection: "team-members", id: doc.id, data: { _status: "draft" } });
    expect(await auditEntries("unpublished", "Lifecycle")).toHaveLength(1);
  });

  it("records changes to Roles, direct Permissions and Turned off, with before and after", async () => {
    const person = await createPerson(payload, { roles: ["author"] });
    await actAs(payload, await load(payload, admin)).update({
      collection: "users",
      id: person.id,
      data: { roles: ["author", "editor"], permissions: ["audit-log.read:all"] },
    });
    const [entry] = await auditEntries("accessChanged", person.email);
    expect(entry.personEmail).toBe(admin.email);
    expect(entry.changes).toEqual({
      before: { roles: ["author"], permissions: [] },
      after: { roles: ["author", "editor"], permissions: ["audit-log.read:all"] },
    });
  });

  it("is readable only by the Admin, and nobody can write, edit or delete entries through the API", async () => {
    const asAdmin = actAs(payload, await load(payload, admin));
    const { docs } = await asAdmin.find({ collection: "audit-log" });
    expect(docs.length).toBeGreaterThan(0);

    for (const person of [editor, author, rep]) {
      await expect(actAs(payload, await load(payload, person)).find({ collection: "audit-log" })).rejects.toThrow();
    }
    const entry = docs[0];
    await expect(
      asAdmin.create({
        collection: "audit-log",
        data: { action: "deleted", summary: "forged", collection: "x", recordId: "1" },
      }),
    ).rejects.toThrow();
    await expect(asAdmin.update({ collection: "audit-log", id: entry.id, data: { summary: "edited" } })).rejects.toThrow();
    await expect(asAdmin.delete({ collection: "audit-log", id: entry.id })).rejects.toThrow();
  });
});

describe("Turning an account off", () => {
  it("logs the person out at once, stops them logging in, and keeps what they made", async () => {
    const person = await createPerson(payload, { roles: ["editor"] });
    const token = await logInWithCode(payload, person);
    const made = await actAs(payload, (await whoIs(payload, token))!).create({ collection: "team-members", data: member("Made before leaving") });

    await actAs(payload, await load(payload, admin)).update({ collection: "users", id: person.id, data: { turnedOff: true } });

    expect(await whoIs(payload, token)).toBeNull();
    await expect(logIn(payload, person)).rejects.toThrow(/turned off/);
    expect((await payload.findByID({ collection: "team-members", id: made.id })).name).toBe("Made before leaving");
    const [entry] = await auditEntries("accessChanged", person.email);
    expect(entry.changes).toEqual({ before: { turnedOff: false }, after: { turnedOff: true } });
  });

  it("can only be done by the Admin, and never to their own account", async () => {
    const asEditor = actAs(payload, await load(payload, editor));
    await expect(asEditor.update({ collection: "users", id: author.id, data: { turnedOff: true } })).rejects.toThrow();
    const asAdmin = actAs(payload, await load(payload, admin));
    await expect(asAdmin.update({ collection: "users", id: admin.id, data: { turnedOff: true } })).rejects.toThrow(/your own/);
    await expect(asAdmin.update({ collection: "users", id: admin.id, data: { roles: ["editor"] } })).rejects.toThrow(/your own/);
    await expect(asAdmin.delete({ collection: "users", id: admin.id })).rejects.toThrow(/your own/);
  });
});

describe("Unlocking accounts", () => {
  it("is refused to everyone but the Admin", async () => {
    // The unlock operation has no wrapper method; this is the access rule Payload's unlock endpoint runs.
    const { Users } = await import("@/payload/collections/Users");
    const unlock = Users.access!.unlock!;
    const req = async (person: User) => ({ req: { user: await load(payload, person), payload } }) as never;
    expect(await unlock(await req(author))).toBe(false);
    expect(await unlock(await req(editor))).toBe(false);
    expect(await unlock(await req(admin))).toBe(true);
  });
});

describe("Permissions migration", () => {
  it("can be rolled back and applied again", async () => {
    const args = { db: (payload.db as unknown as { drizzle: unknown }).drizzle, payload, req: {} } as never;
    await permissionsMigration.down(args);
    await permissionsMigration.up(args);
    expect((await payload.find({ collection: "users", where: { roles: { contains: "admin" } } })).totalDocs).toBeGreaterThan(0);
  });
});
