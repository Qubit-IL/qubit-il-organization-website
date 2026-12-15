import { beforeAll, describe, expect, it, vi } from "vitest";
import type { Payload } from "payload";
import { actAs } from "@/payload/access/act-as";
import { deliverContactMessage } from "@/lib/mail";
import { getTestPayload } from "./helpers/payload";
import { lastEmailTo, linkIn, type SentEmail } from "./helpers/mail";
import { createPerson, load } from "./helpers/people";

vi.mock("server-only", () => ({}));

const LOGO = 'src="https://qubit-il.com/brand/qubit-il-wordmark-dark.png"';

let payload: Payload;
let n = 0;

beforeAll(async () => {
  payload = await getTestPayload();
});

/** The button in an email: the link it opens and its label. */
function button(mail: SentEmail | undefined, label: string): string | undefined {
  return mail?.html?.match(new RegExp(`<a href="([^"]+)"[^>]*>${label}</a>`))?.[1];
}

describe("Every email", () => {
  it("sends the invite with the logo, a Set your password button, the link written out, and a plain-text part", async () => {
    const admin = await createPerson(payload);
    const email = `branded${++n}-${Date.now()}@example.com`;
    await actAs(payload, await load(payload, admin)).create({
      collection: "users",
      data: { email, name: `Ada <b>& co</b>`, roles: ["author"] },
    });
    const mail = lastEmailTo(email);
    const { url } = linkIn(mail);

    expect(mail?.html).toContain(LOGO);
    expect(button(mail, "Set your password")).toBe(url);
    expect(mail?.html?.split(url).length).toBeGreaterThan(2); // the button, and the link written out
    expect(mail?.html).toContain("Ada &lt;b&gt;&amp; co&lt;/b&gt;");
    expect(mail?.html).not.toContain("<b>& co</b>");
    expect(mail?.text).toContain(url);
    expect(mail?.text).toContain("Ada <b>& co</b>");
    expect(mail?.text).not.toMatch(/<(a|p|table|td)\b/);
  });

  it("sends the Forgot password email with the logo, a Choose a new password button and a plain-text part", async () => {
    const person = await createPerson(payload, { roles: ["author"] });
    await payload.forgotPassword({ collection: "users", data: { email: person.email } });
    const mail = lastEmailTo(person.email);
    const { url } = linkIn(mail);

    expect(mail?.html).toContain(LOGO);
    expect(button(mail, "Choose a new password")).toBe(url);
    expect(mail?.text).toContain(url);
  });

  it("sends a contact message to the inbox on the same layout, with a Reply button and what the visitor typed escaped", async () => {
    const result = await deliverContactMessage({
      name: "Grace <i>Hopper</i>",
      email: "grace@example.com",
      topic: "Partnerships",
      message: "Hello & <script>alert(1)</script>",
    });
    expect(result.ok).toBe(true);
    const mail = lastEmailTo("contact@qubit-il.com") as SentEmail & { reply_to?: string | string[] };

    expect(mail?.html).toContain(LOGO);
    expect(button(mail, "Reply to Grace &lt;i&gt;Hopper&lt;/i&gt;")).toMatch(/^mailto:grace%40example\.com\?subject=/);
    expect(mail?.html).toContain("Hello &amp; &lt;script&gt;");
    expect(mail?.html).not.toContain("<script>");
    expect([mail?.reply_to].flat()).toContain("grace@example.com");
    expect(mail?.html).toContain('href="mailto:grace%40example.com"');
    expect(mail?.text).toContain("Hello & <script>alert(1)</script>");
  });
});
